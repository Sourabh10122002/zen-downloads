import chokidar from 'chokidar';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';
const DOWNLOADS_DIR = path.join(os.homedir(), 'Downloads');
// Category Definitions
const CATEGORIES = {
    Images: ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'tiff', 'heic', 'icns', 'ico', 'psd', 'ai'],
    Documents: ['pdf', 'doc', 'docx', 'txt', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'ods', 'odp', 'odt', 'rtf', 'md', 'epub', 'mobi', 'log', 'tex'],
    Videos: ['mp4', 'mov', 'mkv', 'avi', 'wmv', 'flv', 'webm', 'm4v', '3gp', 'mpeg', 'mpg'],
    Audio: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'wma', 'aiff', 'alac'],
    Archives: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'iso', 'tgz', 'xz'],
    Installers: ['dmg', 'pkg', 'mpkg'],
    Apps: ['app', 'exe', 'msi', 'deb', 'rpm', 'apk', 'jar'],
    Code: ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'h', 'hpp', 'html', 'css', 'scss', 'less', 'json', 'xml', 'yaml', 'yml', 'sql', 'sh', 'bat', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'dart', 'lua'],
    Fonts: ['ttf', 'otf', 'woff', 'woff2', 'eot'],
};
// Files to ignore
const IGNORED_EXTENSIONS = ['.crdownload', '.part', '.tmp', '.download', '.swp'];
const IGNORED_FILES = ['.DS_Store', 'desktop.ini', 'thumbs.db'];
// Reverse lookup map for O(1) checking
const EXTENSION_MAP = new Map();
for (const [category, extensions] of Object.entries(CATEGORIES)) {
    for (const ext of extensions) {
        EXTENSION_MAP.set(ext.toLowerCase(), category);
    }
}
/**
 * Generates a unique path by appending a counter if the file already exists.
 * E.g., image.png -> image (1).png
 */
async function getUniquePath(targetPath) {
    if (!(await fs.pathExists(targetPath))) {
        return targetPath;
    }
    const dir = path.dirname(targetPath);
    const ext = path.extname(targetPath);
    const name = path.basename(targetPath, ext);
    let counter = 1;
    while (await fs.pathExists(path.join(dir, `${name} (${counter})${ext}`))) {
        counter++;
    }
    return path.join(dir, `${name} (${counter})${ext}`);
}
/**
 * Processes a single file: determines category and moves it.
 */
async function processFile(filePath) {
    try {
        // Basic checks
        const fileName = path.basename(filePath);
        // Ignore hidden files (starting with .) EXCEPT if we explicitly want to not ignore them (usually we ignore them)
        if (fileName.startsWith('.') || IGNORED_FILES.includes(fileName)) {
            return;
        }
        // Ensure we are processing a file in the user's Downloads root, not a nested file
        if (path.dirname(filePath) !== DOWNLOADS_DIR) {
            return;
        }
        const ext = path.extname(fileName).toLowerCase().replace('.', '');
        if (!ext)
            return; // Ignore files without extension
        if (IGNORED_EXTENSIONS.includes(`.${ext}`))
            return; // Ignore partial downloads
        const category = EXTENSION_MAP.get(ext);
        if (!category)
            return; // No category match, leave it alone
        // Determine target
        const targetDir = path.join(DOWNLOADS_DIR, category);
        await fs.ensureDir(targetDir);
        const targetPath = path.join(targetDir, fileName);
        // Check if we are moving to the same place (shouldn't happen due to dirname check, but safety first)
        if (filePath === targetPath)
            return;
        const uniqueTargetPath = await getUniquePath(targetPath);
        console.log(`[ZenDownloads] Moving: ${fileName} -> ${category}/${path.basename(uniqueTargetPath)}`);
        // Move the file
        await fs.move(filePath, uniqueTargetPath);
    }
    catch (error) {
        // Reduce noise for common errors like file disappearing before we move it (race condition)
        if (error.code === 'ENOENT')
            return;
        console.error(`[ZenDownloads] Error processing ${filePath}:`, error);
    }
}
console.log(`[ZenDownloads] Helper started.`);
console.log(`[ZenDownloads] Watching: ${DOWNLOADS_DIR}`);
// Initialize Watcher
// depth: 0 ensures we only watch the root Downloads folder and don't get events for files inside subfolders (like the ones we just moved files to)
const watcher = chokidar.watch(DOWNLOADS_DIR, {
    persistent: true,
    ignoreInitial: false, // process existing files on startup
    depth: 0,
    awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100
    },
    ignored: [
        /(^|[\/\\])\../, // ignore dotfiles
    ]
});
watcher
    .on('add', (filePath) => processFile(filePath))
    .on('error', error => console.error(`[ZenDownloads] Watcher error: ${error}`));
// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('[ZenDownloads] Stopping...');
    watcher.close().then(() => process.exit(0));
});
//# sourceMappingURL=index.js.map