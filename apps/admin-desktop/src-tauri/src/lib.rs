use tauri::{Url, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;

/// The app's own pages: the bundled build (`tauri.localhost` on Windows) or the dev server.
fn is_app_url(url: &Url) -> bool {
    matches!(url.scheme(), "tauri" | "ipc")
        || matches!(
            url.host_str(),
            Some("tauri.localhost") | Some("ipc.localhost") | Some("localhost")
        )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let handle = app.handle().clone();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("Admin App")
                .inner_size(1280.0, 800.0)
                .min_inner_size(1024.0, 640.0)
                // Same-app pages only; every other link opens in the system browser.
                .on_navigation(move |url| {
                    if is_app_url(url) {
                        return true;
                    }
                    let _ = handle.opener().open_url(url.as_str(), None::<&str>);
                    false
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("the admin desktop app could not start");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_the_app_in_the_window_and_sends_the_rest_out() {
        assert!(is_app_url(&Url::parse("http://tauri.localhost/items").unwrap()));
        assert!(is_app_url(&Url::parse("http://localhost:5173/").unwrap()));
        assert!(!is_app_url(&Url::parse("https://example.com/").unwrap()));
    }
}
