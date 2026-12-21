//! پل JNI کلندی برای اندروید.
//!
//! تنها یک تابع صادرات می‌شود: `Native.handle(String): String` که همان API
//! JSON مشترک وب/اندروید را اجرا می‌کند. ساخت برای اندروید:
//!
//! ```sh
//! cargo ndk -t arm64-v8a -t armeabi-v7a -o ../android/app/src/main/jniLibs \
//!     build --release -p calendi-jni
//! ```

use jni::objects::{JObject, JString};
use jni::sys::jstring;
use jni::JNIEnv;

fn safe_handle(env: &mut JNIEnv, input: &str) -> jstring {
    let output = calendi_core::api::handle(input)
        .unwrap_or_else(|e| format!("{{\"error\":\"{}\"}}", e.replace('"', "'")));
    match env.new_string(output) {
        Ok(s) => s.into_raw(),
        Err(_) => std::ptr::null_mut(),
    }
}

/// ir.calendi.app.core.Native.handle(String): String
#[no_mangle]
pub extern "system" fn Java_ir_calendi_app_core_Native_handle(
    mut env: JNIEnv,
    _this: JObject,
    input: JString,
) -> jstring {
    let input: String = match env.get_string(&input) {
        Ok(s) => s.into(),
        Err(_) => return safe_handle(&mut env, r#"{"t":"cities"}"#),
    };
    safe_handle(&mut env, &input)
}
