# 2.14 أمطار الأقمار — notes for the next run

## Paper opened and read (abstract, methods, results)
Hamouda, M.A., Hinge, G., Yemane, H.S., Al Mosteka, H., Makki, M., Mohamed, M.M. (2023).
Reliability of GPM IMERG Satellite Precipitation Data for Modelling Flash Flood Events in
Selected Watersheds in the UAE. *Remote Sensing* 15(16):3991. https://doi.org/10.3390/rs15163991
Fetched in full text from https://www.mdpi.com/2072-4292/15/16/3991 (MDPI reached).

## Facts usable in the chapter (all from the paper)
- IMERG V06, half-hourly, three products: early, late, final; NASA PPS.
- Three UAE wadis: Wadi Ham, Wadi Taween, Wadi Maidaq; six rain gauges (National Centre of Meteorology).
- Fully distributed physical model; heaviest storm event simulated; one-factor-at-a-time sensitivity.
- IMERG final matched the gauge-driven model best: MAE 1.5 (Ham), 2.37 (Taween), 0.5 (Maidaq).
- All three IMERG products underestimated flood volume (negative percentage volume error, their Table 5).
- Peak flow: IMERG early overestimated peak; IMERG final underestimated peak, in all three wadis.
- Trend analysis 2001-2020 with IMERG final and CHIRPS: increasing total precipitation and
  consecutive wet days -> rising flash flood risk.
- Their conclusion: bias correction is needed before using IMERG final operationally.

## Example to build for 2.14 (paper numbers as inputs, not decoration)
Given: MAE values 1.5 / 2.37 / 0.5 for the three wadis, and volume errors from their Table 5
(need to fetch the table numbers before printing any volume-error figure - do not invent).
Candidate laws already in derive_check: "ratio" (compare MAE between wadis), plus a new
"mae_rel" = MAE / mean observed rainfall (needs the mean; fetch from the paper first).
If the paper does not give a usable mean, build the example on ratios only and say so.

## Still to fetch before writing
- Table 5 volume-error percentages (do not print without them).
- The storm depth per wadi if stated (needed for any relative-error law).

## Reminder of the standing rule from main (08:12)
The real paper must be the INPUT of the worked example, not a line in the source register.
If no published number fits the example, mark the example as fully hypothetical and cite nothing.
