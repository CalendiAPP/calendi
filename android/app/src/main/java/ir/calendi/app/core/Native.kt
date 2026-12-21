package ir.calendi.app.core

/**
 * پل JNI به هستهٔ Rust کلندی.
 *
 * کتابخانهٔ `libcalendi.so` باید پیش از ساخت اندروید با cargo-ndk ساخته و در
 * `app/src/main/jniLibs` قرار گیرد (CI همین کار را انجام می‌دهد):
 *
 * ```sh
 * cargo ndk -t arm64-v8a -t armeabi-v7a -o app/src/main/jniLibs \
 *     build --release -p calendi-jni
 * ```
 */
object Native {
    init {
        System.loadLibrary("calendi")
    }

    /** اجرای یک درخواست JSON و بازگشت پاسخ JSON (همان API وب). */
    external fun handle(request: String): String
}
