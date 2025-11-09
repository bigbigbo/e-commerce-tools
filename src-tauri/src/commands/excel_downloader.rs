use calamine::{open_workbook, Reader, Xlsx, Data};
use reqwest;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::Duration;
use tauri::{AppHandle, Emitter};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DownloadConfig {
    pub excel_path: String,
    pub name_column: String,
    pub url_column: String,
    pub output_dir: String,
    pub delay: u64,
    pub group_by_file: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct ProgressUpdate {
    pub total: usize,
    pub current: usize,
    pub success: usize,
    pub failed: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct LogMessage {
    pub message: String,
    pub level: String,
}

#[tauri::command]
pub fn open_folder(path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {}", e))?;
    }
    
    Ok(())
}

fn column_to_index(col: &str) -> usize {
    let col_upper = col.to_uppercase();
    let mut index = 0;
    for (_i, c) in col_upper.chars().enumerate() {
        if !c.is_ascii_alphabetic() {
            return 0;
        }
        index = index * 26 + (c as usize - 'A' as usize + 1);
    }
    index.saturating_sub(1)
}

fn sanitize_filename(name: &str) -> String {
    name.chars()
        .map(|c| match c {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => '_',
            _ => c,
        })
        .collect::<String>()
        .trim()
        .to_string()
}

fn get_image_extension(url: &str) -> &str {
    let path = url.split('?').next().unwrap_or(url);
    if path.ends_with(".jpg") || path.ends_with(".jpeg") {
        ".jpg"
    } else if path.ends_with(".png") {
        ".png"
    } else if path.ends_with(".gif") {
        ".gif"
    } else if path.ends_with(".webp") {
        ".webp"
    } else if path.ends_with(".bmp") {
        ".bmp"
    } else {
        ".jpg"
    }
}

async fn download_image(url: &str, filepath: &Path) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

    let response = client
        .get(url)
        .send()
        .await
        .map_err(|e| format!("Failed to download: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("HTTP error: {}", response.status()));
    }

    let bytes = response
        .bytes()
        .await
        .map_err(|e| format!("Failed to read response: {}", e))?;

    fs::write(filepath, bytes).map_err(|e| format!("Failed to save file: {}", e))?;

    Ok(())
}

#[tauri::command]
pub async fn start_download(
    app: AppHandle,
    config: DownloadConfig,
) -> Result<String, String> {
    let name_col_idx = column_to_index(&config.name_column);
    let url_col_idx = column_to_index(&config.url_column);

    let _ = app.emit("download-log", LogMessage {
        message: format!("开始处理文件: {}", config.excel_path),
        level: "info".to_string(),
    });

    let mut workbook: Xlsx<_> = open_workbook(&config.excel_path)
        .map_err(|e| format!("无法打开 Excel 文件: {}", e))?;

    let sheet_name = workbook
        .sheet_names()
        .first()
        .ok_or("Excel 文件中没有工作表")?
        .clone();

    let _ = app.emit("download-log", LogMessage {
        message: format!("工作表名称: {}", sheet_name),
        level: "info".to_string(),
    });

    let range = workbook
        .worksheet_range(&sheet_name)
        .map_err(|e| format!("无法读取工作表: {}", e))?;

    let _ = app.emit("download-log", LogMessage {
        message: format!("数据范围: {} 行 × {} 列", range.height(), range.width()),
        level: "info".to_string(),
    });

    let mut output_path = PathBuf::from(&config.output_dir);
    
    if config.group_by_file {
        let excel_file_name = Path::new(&config.excel_path)
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("output");
        output_path.push(sanitize_filename(excel_file_name));
    }
    
    fs::create_dir_all(&output_path)
        .map_err(|e| format!("无法创建输出目录: {}", e))?;

    let _ = app.emit("download-log", LogMessage {
        message: format!("创建目录: {}", output_path.display()),
        level: "info".to_string(),
    });

    let rows: Vec<_> = range.rows().skip(1).collect();
    let total = rows.len();
    let mut current = 0;
    let mut success = 0;
    let mut failed = 0;

    for (row_idx, row) in rows.iter().enumerate() {
        let name_cell = row.get(name_col_idx);
        let url_cell = row.get(url_col_idx);

        if name_cell.is_none() || url_cell.is_none() {
            continue;
        }

        let name = match name_cell.unwrap() {
            Data::String(s) => sanitize_filename(s),
            Data::Int(i) => i.to_string(),
            Data::Float(f) => f.to_string(),
            _ => continue,
        };

        let url = match url_cell.unwrap() {
            Data::String(s) => s.clone(),
            _ => continue,
        };

        if url.is_empty() {
            continue;
        }

        let ext = get_image_extension(&url);
        let filepath = output_path.join(format!("{}{}", name, ext));

        let _ = app.emit("download-log", LogMessage {
            message: format!("正在下载第 {} 行: 名称: {}, 链接: {}", row_idx + 2, name, url),
            level: "info".to_string(),
        });

        current += 1;

        match download_image(&url, &filepath).await {
            Ok(_) => {
                success += 1;
                let _ = app.emit("download-log", LogMessage {
                    message: format!("成功下载: {}", filepath.display()),
                    level: "success".to_string(),
                });
            }
            Err(e) => {
                failed += 1;
                let _ = app.emit("download-log", LogMessage {
                    message: format!("下载失败: {} - {}", url, e),
                    level: "error".to_string(),
                });
            }
        }

        let _ = app.emit("download-progress", ProgressUpdate {
            total,
            current,
            success,
            failed,
        });

        tokio::time::sleep(Duration::from_millis(config.delay)).await;
    }

    let _ = app.emit("download-log", LogMessage {
        message: format!("所有文件处理完成! 总计: {} 张, 成功: {} 张, 失败: {} 张", total, success, failed),
        level: "info".to_string(),
    });

    let _ = app.emit("download-complete", ProgressUpdate {
        total,
        current,
        success,
        failed,
    });

    Ok(format!("下载完成: 成功 {}/{}", success, total))
}
