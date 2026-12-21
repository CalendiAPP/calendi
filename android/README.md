<div dir="rtl">

# اپ اندروید کلندی (Kotlin + Rust)

اپ رسمی کلندی برای اندروید با **Jetpack Compose** نوشته شده و تمام محاسبات را از
هستهٔ **Rust** (از طریق JNI) می‌گیرد. برای انتشار در **کافه‌بازار** طراحی شده است.

## ساخت محلی

پیش‌نیازها:
- Android Studio (یا SDK + JDK 17)
- Rust (rustup) + `cargo-ndk` + NDK

```bash
# ۱) نصب cargo-ndk و هدف‌های اندروید (یک بار)
rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android
cargo install cargo-ndk

# ۲) ساخت هستهٔ Rust برای اندروید
cargo ndk -t arm64-v8a -t armeabi-v7a -t x86_64 \
    -o android/app/src/main/jniLibs \
    build --release -p calendi-jni

# ۳) ساخت APK
cd android
./gradlew assembleDebug     # خروجی: app/build/outputs/apk/debug/app-debug.apk
```

## ساخت خودکار (GitHub Actions)

ورک‌فلوی [`.github/workflows/android.yml`](../.github/workflows/android.yml) با هر تگ
`v*` اجرا می‌شود، هستهٔ Rust را برای سه ABI می‌سازد، APKهای Debug و Release (بدون امضا)
تولید می‌کند و در **GitHub Releases** قرار می‌دهد. بدون تگ هم از تب Actions به‌صورت دستی
قابل اجراست (خروجی در Artifacts).

## امضای Release (برای کافه‌بازار)

۱. یک keystore بسازید و **پشتیبانش را امن نگه دارید**:

```bash
keytool -genkey -v -keystore calendi-release.keystore -alias calendi \
        -keyalg RSA -keysize 2048 -validity 10000
```

۲. امضا با apksigner (خودکار در پروژه، بدون کامیت کردن keystore):

```bash
apksigner sign --ks calendi-release.keystore --out calendi-release.apk \
    app/build/outputs/apk/release/app-release-unsigned.apk
```

۳. (اختیاری) ساخت خودکار امضا در CI: فایل keystore را base64 کنید و در
Secrets ریپو ذخیره کنید (`KEYSTORE_BASE64`، `KEYSTORE_PASSWORD`، `KEY_ALIAS`)،
سپس مرحلهٔ امضا را به ورک‌فلو اضافه کنید.

## انتشار در کافه‌بازار

۱. حساب توسعه‌دهندهٔ [پنل توسعه‌دهندگان کافه‌بازار](https://pips.cafebazaar.ir) را بسازید.
۲. برنامهٔ جدید ثبت کنید: نام «کلندی»، دسته: ابزارها/سبک زندگی.
۳. فایل **APK امضاشده** را بارگذاری کنید (نسخه‌های بعدی باید versionCode بالاتر داشته باشند —
`android/app/build.gradle.kts` → `versionCode`).
۴. توضیحات، آیکون (در `brand/logo-640.png`) و اسکرین‌شات‌ها را اضافه کنید.
۵. بررسی و انتشار.

**نکته:** مجوز MIT اجازهٔ انتشار آزاد می‌دهد؛ ذکر لینک سورس‌کد در صفحهٔ برنامهٔ
کافه‌بازار بهترین رسم است.

## ساختار

```
android/
├── app/src/main/java/ir/calendi/app/
│   ├── MainActivity.kt        # نقطهٔ ورود
│   ├── AppSettings.kt         # تنظیمات پایدار
│   ├── core/Native.kt         # پل JNI به Rust
│   ├── model/Api.kt           # مدل‌ها + لایهٔ JSON
│   └── ui/                    # Compose UI (تقویم، تبدیل، اوقات، قبله، تنظیمات)
├── app/src/main/res/          # رشته‌ها (fa/en)، فونت وزیرمتن، آیکون‌ها
└── gradle/                    + wrapper
```

</div>
