# MD Slope Calculation Explained

## What is MD Slope?

**MD Slope** represents the rate of visual field progression in glaucoma patients, measured in **decibels per year (dB/year)**.

- **Negative slope** (e.g., -4.7 dB/year) = worsening visual field (progression)
- **Zero slope** = stable visual field
- **Positive slope** = improving visual field (rare, usually indicates learning effect or treatment response)

---

## How is "MD Slope: -4.7 ± 1.6 dB / year" Calculated?

### Step 1: Linear Regression

We fit a straight line through the data points using **Ordinary Least Squares (OLS)**:

```
MD = a + b × Time
```

Where:
- **MD** = Mean Deviation (dB) - the dependent variable (y)
- **Time** = Years from baseline - the independent variable (x)
- **b** = Slope (what we're calculating) - the rate of change
- **a** = Intercept - the baseline MD value

### Step 2: Calculate the Slope (b)

The slope is calculated using:

```
b = Σ((xi - x̄)(yi - ȳ)) / Σ((xi - x̄)²)
```

Where:
- **xi** = Time for each test (in years)
- **yi** = MD value for each test (in dB)
- **x̄** = Mean of all times
- **ȳ** = Mean of all MD values

**Example with your data:**

| Test | Time (years) | MD (dB) | Normalized MD |
|------|-------------|---------|---------------|
| 1    | 0.00        | -22.5   | -20.35       |
| 2    | 0.26        | -18.2   | -20.35       |
| 3    | 0.73        | -22.1   | -22.1        |
| 4    | 1.08        | -23.8   | -23.8        |
| 5    | 1.52        | -27.5   | -27.5        |
| 6    | 1.98        | -28.9   | -28.9        |

**Calculation:**
1. Mean time (x̄) = 0.93 years
2. Mean MD (ȳ) = -23.83 dB
3. Calculate numerator: Σ((xi - 0.93)(yi - (-23.83)))
4. Calculate denominator: Σ((xi - 0.93)²)
5. **Slope (b) = numerator / denominator ≈ -4.7 dB/year**

This means the visual field is deteriorating at approximately **4.7 dB per year**.

---

## Step 3: Calculate Standard Error of the Slope

To understand how confident we are in this slope estimate, we calculate the **standard error (SE)**:

```
SE = √(MSE / Σ(xi - x̄)²)
```

Where:
- **MSE** = Mean Squared Error = Σ(residuals²) / (n - 2)
- **Residuals** = Actual MD - Predicted MD
- **n** = Number of data points

**Breaking it down:**

1. **Calculate predicted MD** for each test using the regression line:
   ```
   Predicted MD = a + b × Time
   ```

2. **Calculate residuals** (errors):
   ```
   Residual = Actual MD - Predicted MD
   ```

3. **Calculate MSE**:
   ```
   MSE = (residual₁² + residual₂² + ... + residualₙ²) / (n - 2)
   ```
   We use (n-2) because we estimated 2 parameters (slope and intercept)

4. **Calculate SE of slope**:
   ```
   SE = √(MSE / Σ(xi - x̄)²)
   ```

**Example:**
- If MSE = 2.5 dB²
- If Σ(xi - x̄)² = 2.0 years²
- SE = √(2.5 / 2.0) = √1.25 ≈ 1.12 dB/year

---

## Step 4: Calculate 95% Confidence Interval

The **± value** (e.g., ±1.6) represents the **margin of error** at 95% confidence:

```
Margin of Error = t(α/2, df) × SE
```

Where:
- **t(α/2, df)** = t-distribution value
  - α = 0.05 for 95% confidence (α/2 = 0.025)
  - df = n - 2 (degrees of freedom)
- **SE** = Standard error calculated above

**Example:**
- n = 6 data points
- df = 6 - 2 = 4
- t(0.025, 4) ≈ 2.776 (from t-distribution table)
- SE ≈ 0.58 dB/year
- **Margin of Error = 2.776 × 0.58 ≈ 1.6 dB/year**

---

## Final Result: MD Slope with Confidence Interval

```
MD Slope: -4.7 ± 1.6 dB / year (95% confidence)
```

**Interpretation:**

1. **Point Estimate**: The best estimate of progression rate is **-4.7 dB/year**

2. **Confidence Interval**: We are 95% confident the true progression rate is between:
   - Lower bound: -4.7 - 1.6 = **-6.3 dB/year** (faster progression)
   - Upper bound: -4.7 + 1.6 = **-3.1 dB/year** (slower progression)

3. **Clinical Significance**:
   - Since the entire interval is negative (doesn't include 0)
   - We can be confident there is **statistically significant progression**
   - This is **moderate to rapid progression** requiring clinical intervention

---

## Factors Affecting Confidence Interval Width

### Narrower CI (more precise):
- ✅ More data points
- ✅ Data points spread over longer time
- ✅ Less variability in measurements (reliable tests)
- ✅ Points closer to regression line

### Wider CI (less precise):
- ❌ Fewer data points
- ❌ Data points clustered in time
- ❌ High variability (unreliable tests)
- ❌ Outliers far from regression line

---

## Code Implementation

In the script, this is calculated as:

```javascript
// Step 1: Calculate slope using OLS
const slope = numerator / denominator;

// Step 2: Calculate MSE
const mse = ssRes / (n - 2);

// Step 3: Calculate SE of slope
const se = Math.sqrt(mse / denominator);

// Step 4: Get t-value for 95% CI
const tValue = tValues[n-2]; // From lookup table

// Step 5: Calculate margin of error
const marginOfError = tValue * se;

// Result
const slopeCI = marginOfError;
console.log(`MD Slope: ${slope.toFixed(1)} ± ${slopeCI.toFixed(1)} dB/year`);
```

---

## Clinical Use

### Progression Categories:
- **Stable**: -0.5 to +0.5 dB/year
- **Slow**: -0.5 to -1.5 dB/year
- **Moderate**: -1.5 to -2.5 dB/year
- **Rapid**: < -2.5 dB/year

### Decision Making:
1. **MD Slope = -4.7 ± 1.6 dB/year** → This is **rapid progression**
2. Even the best-case scenario (-3.1 dB/year) is still concerning
3. **Clinical action**: Consider intensifying treatment
4. **Follow-up**: More frequent monitoring recommended

---

## Why Use This Method?

1. **Objective**: Mathematical, not subjective
2. **Quantitative**: Gives a specific rate (not just "getting worse")
3. **Statistical**: Includes confidence interval (uncertainty)
4. **Standardized**: Comparable across patients and studies
5. **Predictive**: Can estimate future visual field loss

---

## Limitations

1. **Assumes linear progression** (may not always be true)
2. **Needs at least 5 tests** for reliability
3. **Affected by test reliability** (why we filter FP, FN, FL > 33.3%)
4. **Learning effect** (first few tests may show improvement)
5. **Treatment changes** can alter the slope

This is why **baseline normalization** (averaging first 2 tests) is used to reduce learning effect variability.

