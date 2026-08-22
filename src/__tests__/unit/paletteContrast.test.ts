import fs from 'fs'
import path from 'path'

// Files that are allowed to break the palette rules
const ALLOWLIST_TEXT_OPACITY = ['app/resultados/page.tsx']
// Exceção já documentada em I-B21 (itálica do hero em caramel-500; glifo decorativo em
// resultados): caramel-500/sage-600 como cor de ícone/glifo decorativo (aria-hidden) ou
// como eyebrow sobre foto com scrim escuro — nunca corpo de texto sobre fundo claro.
// components/ui/CredentialScroll.tsx:20 e components/ui/FaqAccordion.tsx — glifo/ícone
// decorativo (✦, +/−) com aria-hidden. app/sobre/page.tsx:26 e app/metodo/page.tsx:145 —
// mesmo padrão de eyebrow/ícone já permitido em app/page.tsx e app/resultados/page.tsx.
const ALLOWLIST_SAGE_CARAMEL_TEXT = [
  'app/page.tsx',
  'app/resultados/page.tsx',
  'app/sobre/page.tsx',
  'app/metodo/page.tsx',
  'components/ui/CredentialScroll.tsx',
  'components/ui/FaqAccordion.tsx',
]

interface ViolationMatch {
  file: string
  line: number
  content: string
}

/**
 * Recursively find all .ts and .tsx files in srcDir, excluding blacklisted paths
 */
function findSourceFiles(srcDir: string, blacklist: string[]): string[] {
  const files: string[] = []

  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      const relativePath = path.relative(srcDir, fullPath).replace(/\\/g, '/')

      // Check if this path matches any blacklist pattern
      const isBlacklisted = blacklist.some((pattern) => {
        if (entry.isDirectory()) {
          return relativePath.startsWith(pattern)
        } else {
          return relativePath === pattern
        }
      })

      if (isBlacklisted) {
        continue
      }

      if (entry.isDirectory()) {
        walk(fullPath)
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        files.push(fullPath)
      }
    }
  }

  walk(srcDir)
  return files
}

/**
 * Find all matches of a regex pattern in a file, returning line numbers
 */
function findViolations(
  filePath: string,
  pattern: RegExp,
  srcDir: string
): ViolationMatch[] {
  const content = fs.readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')
  const violations: ViolationMatch[] = []

  lines.forEach((line, index) => {
    if (pattern.test(line)) {
      violations.push({
        file: path.relative(srcDir, filePath),
        line: index + 1,
        content: line.trim(),
      })
    }
  })

  return violations
}

describe('Palette Contrast Rules', () => {
  const srcDir = path.resolve(__dirname, '../../')
  const blacklistedPaths = [
    'app/admin',
    'components/admin',
    'components/layout/AdminSidebar.tsx',
    '__tests__',
  ]

  it('should not use opacity on text color classes', () => {
    const files = findSourceFiles(srcDir, blacklistedPaths)
    const pattern = /text-(forest-800|cream-50|sage-600|caramel-500)\/\d+/
    const allViolations: ViolationMatch[] = []

    files.forEach((filePath) => {
      const relativePath = path.relative(srcDir, filePath).replace(/\\/g, '/')
      // Skip allowlisted files
      if (ALLOWLIST_TEXT_OPACITY.some((allowed) => relativePath.endsWith(allowed))) {
        return
      }

      const violations = findViolations(filePath, pattern, srcDir)
      allViolations.push(...violations)
    })

    if (allViolations.length > 0) {
      const message = allViolations
        .map((v) => `${v.file}:${v.line} - ${v.content}`)
        .join('\n')
      expect(allViolations).toEqual([])
    }
  })

  it('should not use sage-600 or caramel-500 as text color', () => {
    const files = findSourceFiles(srcDir, blacklistedPaths)
    const pattern = /text-(sage-600|caramel-500)/
    const allViolations: ViolationMatch[] = []

    files.forEach((filePath) => {
      const relativePath = path.relative(srcDir, filePath).replace(/\\/g, '/')
      // Skip allowlisted files
      if (ALLOWLIST_SAGE_CARAMEL_TEXT.some((allowed) => relativePath.endsWith(allowed))) {
        return
      }

      const violations = findViolations(filePath, pattern, srcDir)
      allViolations.push(...violations)
    })

    if (allViolations.length > 0) {
      const message = allViolations
        .map((v) => `${v.file}:${v.line} - ${v.content}`)
        .join('\n')
      expect(allViolations).toEqual([])
    }
  })

  it('should not use tokens outside the palette', () => {
    const files = findSourceFiles(srcDir, blacklistedPaths)
    const pattern = /caramel-600|sand-300|text-white/
    const allViolations: ViolationMatch[] = []

    files.forEach((filePath) => {
      const violations = findViolations(filePath, pattern, srcDir)
      allViolations.push(...violations)
    })

    if (allViolations.length > 0) {
      const message = allViolations
        .map((v) => `${v.file}:${v.line} - ${v.content}`)
        .join('\n')
      expect(allViolations).toEqual([])
    }
  })
})
