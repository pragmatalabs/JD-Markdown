import { readdir, readFile, writeFile, unlink, rename, stat, mkdir } from 'fs/promises'
import { join, extname, basename } from 'path'
import { watch } from 'chokidar'
import type { FSWatcher } from 'chokidar'

export interface FileNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
}

export class FileService {
  private watcher: FSWatcher | null = null

  async readDirectory(dirPath: string): Promise<FileNode[]> {
    const entries = await readdir(dirPath, { withFileTypes: true })
    const nodes: FileNode[] = []

    const sorted = entries.sort((a, b) => {
      if (a.isDirectory() && !b.isDirectory()) return -1
      if (!a.isDirectory() && b.isDirectory()) return 1
      return a.name.localeCompare(b.name)
    })

    for (const entry of sorted) {
      if (entry.name.startsWith('.')) continue

      const fullPath = join(dirPath, entry.name)

      if (entry.isDirectory()) {
        const children = await this.readDirectory(fullPath)
        nodes.push({
          name: entry.name,
          path: fullPath,
          type: 'directory',
          children
        })
      } else if (extname(entry.name).toLowerCase() === '.md') {
        nodes.push({
          name: entry.name,
          path: fullPath,
          type: 'file'
        })
      }
    }

    return nodes
  }

  async readFileContent(filePath: string): Promise<string> {
    return readFile(filePath, 'utf-8')
  }

  async writeFileContent(filePath: string, content: string): Promise<void> {
    await writeFile(filePath, content, 'utf-8')
  }

  async createFile(dirPath: string, name: string): Promise<string> {
    const fileName = name.endsWith('.md') ? name : `${name}.md`
    const filePath = join(dirPath, fileName)
    await writeFile(filePath, '', 'utf-8')
    return filePath
  }

  async createDirectory(dirPath: string, name: string): Promise<string> {
    const fullPath = join(dirPath, name)
    await mkdir(fullPath, { recursive: true })
    return fullPath
  }

  async deleteFile(filePath: string): Promise<void> {
    await unlink(filePath)
  }

  async renameFile(oldPath: string, newPath: string): Promise<void> {
    await rename(oldPath, newPath)
  }

  async getFileStats(filePath: string): Promise<{ size: number; modified: Date }> {
    const s = await stat(filePath)
    return { size: s.size, modified: s.mtime }
  }

  watchDirectory(
    dirPath: string,
    onChange: (event: string, path: string) => void
  ): void {
    this.stopWatching()

    this.watcher = watch(dirPath, {
      ignoreInitial: true,
      ignored: /(^|[\/\\])\./,
      persistent: true,
      depth: 10
    })

    this.watcher
      .on('add', (path) => onChange('add', path))
      .on('unlink', (path) => onChange('unlink', path))
      .on('addDir', (path) => onChange('addDir', path))
      .on('unlinkDir', (path) => onChange('unlinkDir', path))
      .on('change', (path) => onChange('change', path))
  }

  stopWatching(): void {
    if (this.watcher) {
      this.watcher.close()
      this.watcher = null
    }
  }
}
