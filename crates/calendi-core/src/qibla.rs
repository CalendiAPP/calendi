//! جهت قبله و فاصله تا کعبه از مختصات جغرافیایی.

/// مختصات کعبه (مسجدالحرام)
pub const KAABA_LAT: f64 = 21.4224779;
pub const KAABA_LNG: f64 = 39.8251832;
/// شعاع متوسط زمین (کیلومتر)
const EARTH_R: f64 = 6371.0088;
const DEG: f64 = std::f64::consts::PI / 180.0;

/// زاویهٔ قبله (درجه، ۰ = شمال، ۹۰ = شرق؛ سمتِ گشوده از مبدأ به کعبه)
pub fn qibla_bearing(lat: f64, lng: f64) -> f64 {
    let (la, lo) = (lat * DEG, lng * DEG);
    let (ka, ko) = (KAABA_LAT * DEG, KAABA_LNG * DEG);
    let dlng = ko - lo;
    let y = dlng.sin() * ka.cos();
    let x = la.cos() * ka.sin() - la.sin() * ka.cos() * dlng.cos();
    y.atan2(x).to_degrees().rem_euclid(360.0)
}

/// فاصلهٔ دایرهٔ عظیمه تا کعبه (کیلومتر)
pub fn kaaba_distance(lat: f64, lng: f64) -> f64 {
    let (la, lo) = (lat * DEG, lng * DEG);
    let (ka, ko) = (KAABA_LAT * DEG, KAABA_LNG * DEG);
    let central = ka
        .sin()
        .mul_add(la.sin(), ka.cos() * la.cos() * (ko - lo).cos());
    central.clamp(-1.0, 1.0).acos() * EARTH_R
}

#[cfg(test)]
mod tests {
    use super::*;

    /// قبله در تهران ≈ ۲۱۸ درجه (جنوب‌غربی)
    #[test]
    fn tehran_qibla() {
        let b = qibla_bearing(35.6892, 51.389);
        assert!((b - 218.3).abs() < 3.0, "قبله تهران: {b}");
    }

    /// در مکه باید تقریباً بی‌جهت باشد و فاصله صفر
    #[test]
    fn at_kaaba() {
        let d = kaaba_distance(KAABA_LAT, KAABA_LNG);
        assert!(d < 1.0, "فاصله در کعبه: {d}");
    }

    /// فاصله تهران تا مکه ≈ ۱۹۴۰ کیلومتر
    #[test]
    fn tehran_distance() {
        let d = kaaba_distance(35.6892, 51.389);
        assert!((d - 1940.0).abs() < 60.0, "فاصله تهران-مکه: {d}");
    }
}
