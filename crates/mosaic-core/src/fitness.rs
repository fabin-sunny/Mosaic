//! Error over corresponding RGB channels of normalized RGBA buffers.
#[derive(Clone, Copy, Debug)]
pub struct ErrorMetrics {
    pub squared_sum: u64,
    pub mse: f64,
    pub mae: f64,
}
impl ErrorMetrics {
    pub fn rmse(self) -> f64 {
        self.mse.sqrt()
    }
    pub fn similarity(self) -> f64 {
        (100. * (1. - self.rmse() / 255.)).clamp(0., 100.)
    }
    pub fn psnr(self) -> f64 {
        10. * (65025. / self.mse).log10()
    }
}
pub fn compare(target: &[u8], result: &[u8]) -> Result<ErrorMetrics, &'static str> {
    if target.len() != result.len()
        || target.is_empty()
        || !target.len().is_multiple_of(4)
        || target.len() > 512 * 512 * 4
    {
        return Err("Expected equally sized bounded RGBA images");
    }
    let mut squared_sum = 0u64;
    let mut absolute_sum = 0u64;
    for (a, b) in target.chunks_exact(4).zip(result.chunks_exact(4)) {
        for ch in 0..3 {
            let d = u64::from(a[ch].abs_diff(b[ch]));
            squared_sum += d * d;
            absolute_sum += d;
        }
    }
    let n = (target.len() / 4 * 3) as f64;
    Ok(ErrorMetrics {
        squared_sum,
        mse: squared_sum as f64 / n,
        mae: absolute_sum as f64 / n,
    })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn endpoints_and_partial_difference() {
        let black = [0, 0, 0, 255];
        let white = [255; 4];
        let same = compare(&black, &black).unwrap();
        assert_eq!(same.similarity(), 100.);
        assert!(same.psnr().is_infinite());
        let opposite = compare(&black, &white).unwrap();
        assert_eq!(opposite.mae, 255.);
        assert_eq!(opposite.similarity(), 0.);
        let diff = compare(&black, &[3, 0, 0, 255]).unwrap();
        assert_eq!(diff.mse, 3.);
        assert_eq!(diff.mae, 1.);
        assert!(compare(&[], &[]).is_err());
    }
}

/// Internal hot path for already validated equal-sized buffers. A partial sum
/// reaching the incumbent cannot yield a strictly improving candidate.
pub(crate) fn improving_sse(target: &[u8], pixels: &[u8], incumbent: u64) -> Option<u64> {
    let mut sum = 0u64;
    for (a, b) in target.chunks(256).zip(pixels.chunks(256)) {
        for (p, q) in a.chunks_exact(4).zip(b.chunks_exact(4)) {
            for channel in 0..3 {
                let d = u64::from(p[channel].abs_diff(q[channel]));
                sum += d * d;
            }
        }
        if sum >= incumbent {
            return None;
        }
    }
    Some(sum)
}
#[cfg(test)]
mod reference_tests {
    use super::*;
    #[test]
    fn cutoff_agrees_with_full_error() {
        let source: Vec<_> = (0..2048).map(|n| (n * 71) as u8).collect();
        let result: Vec<_> = source.iter().rev().copied().collect();
        let full = compare(&source, &result).unwrap().squared_sum;
        for cutoff in [0, full - 1, full, full + 1, u64::MAX] {
            assert_eq!(
                improving_sse(&source, &result, cutoff),
                (full < cutoff).then_some(full)
            );
        }
    }
}
