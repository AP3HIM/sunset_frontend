# upload.py
import os
import time
import argparse
import platform
import subprocess

import sys
import signal_server



script_dir = os.path.dirname(os.path.abspath(__file__))
if script_dir not in sys.path:
    sys.path.insert(0, script_dir)

lib_dir = os.path.join(script_dir, "Lib", "site-packages")
if os.path.exists(lib_dir) and lib_dir not in sys.path:
    sys.path.append(lib_dir)

import pyautogui

try:
    import pyperclip
except ImportError:
    pyperclip = None

from amp import upload_instagram_electron, upload_tiktok_electron, upload_twitter_electron, upload_youtube_electron
from utils import launch_chrome, launch_chrome_with_extension, open_new_tab_and_search, find_chrome_exe

print("Raw sys.argv:", sys.argv)

# Platforms this release supports. YouTube and X are not part of the Chrome
# extension, so anything else is skipped with a clear message instead of
# half-running and typing into the wrong window.
SUPPORTED_PLATFORMS = ["tiktok", "instagram", "twitter"]

# The extension's Chrome Web Store page. Paste the link from the developer
# dashboard: https://chromewebstore.google.com/detail/<extension-id>
# If the extension isn't detected, this page is opened in Chrome for the user.
EXTENSION_STORE_URL = "https://chromewebstore.google.com/detail/kfbhijfogikjkomlpoglpebolopbllip"

# How long to wait for the extension to answer after the first tab opens.
EXTENSION_WAIT_SECONDS = 20


def ensure_extension_ready():
    """The extension pings the local server whenever a TikTok/Instagram page
    finishes loading while this app is running. If that never happens, the
    extension isn't installed (or is disabled) and the DOM steps (clicking
    Post, Share, etc.) can't work, so say so instead of half-uploading."""
    if signal_server.wait_for("extension-ready", timeout=EXTENSION_WAIT_SECONDS):
        return True
    print("[SETUP] SunsetUploader's Chrome extension wasn't detected.")
    if EXTENSION_STORE_URL:
        print("[SETUP] Opening its Chrome Web Store page: click 'Add to Chrome', then run the upload again.")
        print(f"[SETUP] {EXTENSION_STORE_URL}")
        open_extension_page()
    else:
        print("[SETUP] Install 'SunsetUploader Companion' from the Chrome Web Store, then run the upload again.")
    return False


def open_extension_page():
    """Open the Store page in Chrome itself (the user's default browser might
    not be Chrome), falling back to the default browser."""
    try:
        chrome_exe = find_chrome_exe()
        if chrome_exe:
            subprocess.Popen([chrome_exe, EXTENSION_STORE_URL])
            return
    except Exception:
        pass
    try:
        import webbrowser
        webbrowser.open(EXTENSION_STORE_URL)
    except Exception:
        pass


def copy_to_clipboard(text):
    if pyperclip:
        pyperclip.copy(text)
        return True
    plat = platform.system()
    try:
        if plat == "Windows":
            p = subprocess.Popen(['clip'], stdin=subprocess.PIPE, shell=True)
            p.stdin.write(text.encode('utf-8'))
            p.stdin.close()
        elif plat == "Darwin":
            p = subprocess.Popen(['pbcopy'], stdin=subprocess.PIPE)
            p.stdin.write(text.encode('utf-8'))
            p.stdin.close()
        else:
            p = subprocess.Popen(['xclip', '-selection', 'clipboard'], stdin=subprocess.PIPE)
            p.stdin.write(text.encode('utf-8'))
            p.stdin.close()
        return True
    except Exception:
        return False


def paste_path_and_confirm(abs_path):
    try:
        old_clip = pyperclip.paste() if pyperclip else None
    except:
        old_clip = None

    print(f"[DEBUG] Pasting file path: {abs_path}")
    ok = copy_to_clipboard(abs_path)
    time.sleep(0.25)
    if not ok:
        print("[DEBUG] Clipboard copy failed, typing manually")
        pyautogui.write(abs_path, interval=0.02)
    else:
        if platform.system() == 'Darwin':
            pyautogui.hotkey('command', 'v')
        else:
            pyautogui.hotkey('ctrl', 'v')
    time.sleep(0.25)
    pyautogui.press('enter')
    print("[DEBUG] Pressed ENTER after pasting")

    if pyperclip and old_clip is not None:
        time.sleep(0.1)
        pyperclip.copy(old_clip)


def write_youtube_signal(caption, video_file):
    import json
    signals_dir = os.path.join(os.path.expanduser("~"), "sunsetuploader", "signals")
    os.makedirs(signals_dir, exist_ok=True)
    payload = {
        "caption": caption,
        "description": "",
        "video": video_file,
        "status": "READY",
    }
    signal_path = os.path.join(signals_dir, "youtube_ready.json")
    with open(signal_path, "w", encoding="utf-8") as f:
        json.dump(payload, f)
    print(f"[YT] Signal written to {signal_path}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--caption',     type=str, default="")
    parser.add_argument('--video',       type=str, required=True)
    parser.add_argument('--platforms',   nargs='+', action='append', default=[])
    parser.add_argument('--mode',        type=str, default="full",
                        choices=["full", "file-select-only", "pag-fallback", "write-title", "write-title-retry", "crop-select"])
    parser.add_argument('--dom-caption', type=str, default="0")
    parser.add_argument('--dom-post',    type=str, default="0")

    args = parser.parse_args()

    caption        = args.caption
    video          = os.path.abspath(args.video)
    platforms      = [p for group in args.platforms for p in group]
    mode           = args.mode
    dom_caption_ok = args.dom_caption == "1"
    dom_post_ok    = args.dom_post    == "1"

    print(f"DEBUG: caption={caption!r}, video={video!r}, platforms={platforms!r}, mode={mode!r}")
    print(f"File exists? {os.path.exists(video)}")

    if mode == "file-select-only":
        platform_arg = platforms[0] if platforms else None
        print(f"File-select-only for: {platform_arg}")
        if platform_arg == "tiktok":
            upload_tiktok_electron.select_file_only(video, paste_path_and_confirm)
        elif platform_arg == "instagram":
            upload_instagram_electron.select_file_only(video, paste_path_and_confirm, select_crop=True)
        elif platform_arg == "youtube":
            upload_youtube_electron.select_file_only(video, paste_path_and_confirm)
        elif platform_arg == "twitter":
            upload_twitter_electron.select_file_only(video, paste_path_and_confirm)
        print("File selection complete.")
        return

    if mode == "pag-fallback":
        platform_arg = platforms[0] if platforms else None
        print(f"PAG fallback for: {platform_arg}, dom_caption={dom_caption_ok}, dom_post={dom_post_ok}")

        if platform_arg == "tiktok":
            if not dom_caption_ok:
                upload_tiktok_electron.write_caption_pag(caption)
            if not dom_post_ok:
                pyautogui.moveTo(960, 600)
                time.sleep(0.3)
                pyautogui.scroll(-10000)
                time.sleep(0.5)
                upload_tiktok_electron.wait_for_post_button()

        elif platform_arg == "instagram":
            if not dom_caption_ok:
                upload_instagram_electron.write_caption_pag(caption)

        print("PAG fallback complete.")
        return

    if mode == "write-title":
        print(f"Write-title mode: caption={caption!r}")
        upload_youtube_electron.write_title_pag(caption)
        print("write-title complete.")
        return

    if mode == "write-title-retry":
        print(f"Write-title-retry mode: caption={caption!r}")
        upload_youtube_electron.write_title_pag_retry(caption)
        print("write-title-retry complete.")
        return

    if mode == "crop-select":
        print("Crop-select mode: PAG clicking 9:16 coords")
        upload_instagram_electron.select_crop_pag()
        print("Crop select complete.")
        return

    # ── full — hybrid DOM+PAG ───────────────────────────────────────────────
    skipped = [p for p in platforms if p not in SUPPORTED_PLATFORMS]
    if skipped:
        print(f"Skipping unsupported platform(s): {skipped}. Supported: {SUPPORTED_PLATFORMS}")
    platforms = [p for p in platforms if p in SUPPORTED_PLATFORMS]
    if not platforms:
        print("No supported platforms selected — nothing to do.")
        sys.exit(1)

    print(f"Full mode for: {platforms}")
    launch_chrome_with_extension()
    time.sleep(1)

    # The extension only acts while this local server is up (so it never
    # touches normal browsing), so it has to be running before any tab opens.
    signal_server.start()

    extension_ok = None

    def extension_ready():
        nonlocal extension_ok
        if extension_ok is None:
            extension_ok = ensure_extension_ready()
        return extension_ok

    if 'tiktok' in platforms:
        try:
            open_new_tab_and_search("tiktok.com/upload", delay=1.5)
            if not extension_ready():
                sys.exit(2)
            upload_tiktok_electron.upload(caption, video, paste_path_and_confirm)
        except Exception as e:
            print(f"Error during TikTok upload: {e}")

    if 'instagram' in platforms:
        try:
            signal_server.start()
            open_new_tab_and_search("instagram.com/?sunset_upload=1", delay=1.5)
            if not extension_ready():
                sys.exit(2)
            upload_instagram_electron.upload_instagram_chrome_only(caption, video, paste_path_and_confirm)
        except Exception as e:
            print(f"Error during Instagram upload: {e}")

    if 'twitter' in platforms:
        try:
            signal_server.start()
            open_new_tab_and_search("x.com/compose/post", delay=3.0)
            upload_twitter_electron.upload_twitter_hybrid(caption, video, paste_path_and_confirm)
        except Exception as e:
            print(f"Error during Twitter upload: {e}")

    if 'youtube' in platforms:
        try:
            signal_server.start()
            open_new_tab_and_search("studio.youtube.com/?sunset_upload=1", delay=6.0)
            upload_youtube_electron.select_file_only(video, paste_path_and_confirm)
            upload_youtube_electron.write_title_pag(caption)
            upload_youtube_electron.handle_publish_fallback()
        except Exception as e:
            print(f"Error during YouTube upload: {e}")

    print("Upload process complete!")


if __name__ == "__main__":
    main()