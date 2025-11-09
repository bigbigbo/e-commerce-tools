# Project Context

## Purpose
E-commerce tools - A desktop application built with Tauri for e-commerce management and utilities.

## Tech Stack

### Frontend
- **React 19.1.1** - UI library with latest features
- **TypeScript 5.9.3** - Type-safe development
- **Vite 7.1.7** - Fast build tool with HMR support
- **Ant Design 5.28.0** - Enterprise UI component library
- **Tailwind CSS 4.1.17** - Utility-first CSS framework

### Desktop Framework
- **Tauri 2.9.2** - Lightweight desktop framework
- **Rust 1.77.2+** - Backend runtime (edition 2021)

### Development Tools
- **ESLint 9.36.0** - Code linting with TypeScript support
- **PostCSS 8.5.6** - CSS processing with Tailwind v4 plugin
- **TypeScript ESLint 8.45.0** - TypeScript-specific linting rules

## Project Conventions

### Code Style
- **Language**: TypeScript (strict mode)
- **Formatting**: ESLint with recommended configs
- **File naming**: 
  - Components: PascalCase (e.g., `App.tsx`)
  - Utilities: camelCase
  - Styles: kebab-case or same as component
- **Import order**: External dependencies → Internal modules → Styles
- **React patterns**: 
  - Functional components with hooks
  - React 19 best practices
  - ConfigProvider wrapper for Ant Design theming

### Architecture Patterns
- **Frontend**: Component-based architecture with React
- **State Management**: React hooks (useState, useEffect, etc.)
- **Styling**: Hybrid approach - Tailwind utilities + Ant Design components
- **Build**: Vite for bundling, TypeScript compilation before build
- **Desktop**: Tauri for native capabilities with Rust backend

### CSS/Styling Strategy
- **Tailwind CSS**: Utility classes for custom layouts and spacing
- **Ant Design**: Pre-built components for enterprise UI patterns
- **Compatibility**: Tailwind preflight disabled to avoid conflicts with Ant Design
- **CSS Modules**: Available via Vite for scoped styles when needed

### Testing Strategy
- No testing framework currently configured
- Recommended: Add Vitest for unit tests, React Testing Library for component tests

### Git Workflow
- Standard feature branch workflow
- Build verification: `npm run build` (TypeScript check + Vite build)
- Linting: `npm run lint` (ESLint check)

## Domain Context
E-commerce tools application focusing on desktop utilities for e-commerce operations. Built as a cross-platform desktop application using web technologies.

## Important Constraints
- **React Version**: Using React 19 (latest) - ensure compatibility with dependencies
- **Tailwind v4**: Using new PostCSS plugin `@tailwindcss/postcss` instead of legacy plugin
- **Ant Design Integration**: Preflight disabled in Tailwind to prevent CSS conflicts
- **Tauri**: Desktop-first application, not a web application
- **Module Type**: ES Modules (type: "module" in package.json)

## External Dependencies
- **Ant Design**: Enterprise component library for UI
- **Tauri Plugins**: 
  - tauri-plugin-log for logging capabilities
- **Build Tools**: 
  - Vite for development and production builds
  - TypeScript compiler for type checking
  - PostCSS for CSS processing
