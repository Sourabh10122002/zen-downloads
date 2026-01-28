# ZenDownloads

ZenDownloads watches your `~/Downloads` folder and automatically organizes files into subfolders (Images, Documents, Videos, etc.).

## Logs
- **Output Log**: `~/user/projects/zen-downloads/zen-downloads.log`
- **Error Log**: `~/user/projects/zen-downloads/zen-downloads.error.log`

## Status
The tool runs as a background service (LaunchAgent).

## Controls

### Check Status
```bash
tail -f ~/user/projects/zen-downloads/zen-downloads.log
```

### Restart Service
```bash
launchctl unload ~/Library/LaunchAgents/com.sourabh.zendownloads.plist
launchctl load ~/Library/LaunchAgents/com.sourabh.zendownloads.plist
```

### Uninstall
To stop the organizer and remove the auto-start configuration:
```bash
launchctl unload ~/Library/LaunchAgents/com.sourabh.zendownloads.plist
rm ~/Library/LaunchAgents/com.sourabh.zendownloads.plist
```
