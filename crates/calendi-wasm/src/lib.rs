//! لایهٔ WASM کلندی: پل بین هستهٔ Rust و جاوااسکریپت.
//!
//! تمام منطق در `calendi-core` است؛ اینجا فقط توابع سبک برای مرورگر تعریف
//! می‌شوند. ساخت: `wasm-pack build --target web --out-dir ../../web/pkg`

use wasm_bindgen::prelude::*;

/// پردازش یک درخواست JSON (همان API مشترک وب/اندروید)
#[wasm_bindgen]
pub fn handle(request: &str) -> String {
    match calendi_core::api::handle(request) {
        Ok(out) => out,
        Err(e) => format!("{{\"error\":\"{}\"}}", e.replace('"', "'")),
    }
}

/// نسخهٔ هسته
#[wasm_bindgen]
pub fn core_version() -> String {
    calendi_core::VERSION.to_string()
}
