# Glaucoma Mean Deviation (MD) Progression Analysis

An interactive D3.js visualization for analyzing glaucoma progression using Mean Deviation (MD) values from visual field tests. Features custom linear regression implementation with 95% confidence intervals and clinical validation standards.

## Features

✨ **Clinical Data Validation** - Ensures ≥5 data points and reliability indices ≤33.3%  
✨ **Baseline Normalization** - Normalizes to average of first 2 MD values (clinical standard)  
✨ **95% Confidence Intervals** - Statistical confidence bands around regression line  
✨ **Smart Line Rendering** - Solid line for fitted data, dashed for extrapolation  
✨ **MD Slope Display** - Shows rate of progression (dB/year) with confidence interval  
✨ **Interactive Tooltips** - Displays date, MD value, and time from baseline  
✨ **Square Markers** - Standard visualization for ophthalmology charts  

## Clinical Requirements

### Data Validation
The visualization automatically validates:
- **Minimum 5 data points** required for reliable slope analysis
- **Reliability indices** (FP, FN, FL) must all be ≤ 33.3%
- Unreliable data points are automatically filtered out

### Baseline Normalization
Following clinical standards for glaucoma progression tracking:
1. Calculate average of first 2 MD values
2. Use this baseline for the first 2 normalized points
3. Subsequent points retain their original MD values
4. This approach reduces baseline variability

## Data Structure

### JSON Format
```json
[
  {
    "date": "2022-01-15",
    "md": -22.5,
    "fp": 2,
    "fn": 5,
    "fl": 10
  },
  ...
]
```

### Fields
- **date** (string): Test date in YYYY-MM-DD format
- **md** (number): Mean Deviation in dB (typically -30 to +5 range)
- **fp** (number): False Positive rate (%)
- **fn** (number): False Negative rate (%)
- **fl** (number): Fixation Loss rate (%)

## Statistical Methods

### Linear Regression
Uses ordinary least squares method:
```
y = a + bx
```
Where:
- **b** (slope) = Rate of MD change (dB/year)
- **a** (intercept) = Baseline MD value
- **x** = Time in years from first test
- **y** = Mean Deviation (dB)

### Confidence Intervals

#### 95% CI for Slope
```javascript
SE = sqrt(MSE / Σ(xi - xmean)²)
CI = slope ± t(0.975, n-2) × SE
```

#### 95% Confidence Band
```javascript
SE_pred = sqrt(MSE × (1 + 1/n + (x - xmean)² / Σ(xi - xmean)²))
Band = ŷ ± 1.96 × SE_pred
```

Where:
- **MSE** = Mean Squared Error
- **SE** = Standard Error
- **n** = Number of data points
- **t** = t-distribution value for degrees of freedom (n-2)

## Visualization Components

### 1. Regression Line (Blue)
- **Solid line**: Fitted through actual data range
- **Dashed line**: Extrapolation before first and after last data point
- Clearly distinguishes fitted vs. predicted values

### 2. Confidence Band (Gray)
- Shaded area around regression line
- Represents 95% confidence interval for predictions
- Widens at extremes due to increased uncertainty

### 3. Data Points (Black Squares)
- 12×12 pixel squares (standard for medical charts)
- Only shows validated reliable data points
- Interactive hover shows full test details

### 4. MD Slope Display
Format: **"MD Slope: -1.0 ± 3.8 dB / year (95% confidence)"**
- Displayed below the graph in blue
- Critical clinical metric for progression rate
- Includes confidence interval for interpretation

## Clinical Interpretation

### MD Slope Values
- **> 0 dB/year**: Improving (rare, may indicate treatment effect)
- **0 to -1 dB/year**: Stable or slow progression
- **-1 to -2 dB/year**: Moderate progression (monitor closely)
- **< -2 dB/year**: Rapid progression (intervention needed)

### Confidence Intervals
- **Narrow CI**: More confident in slope estimate
- **Wide CI**: Less reliable, may need more data points
- **CI includes 0**: Progression not statistically significant

## Usage

1. **Prepare your data** in `data.json` with dates, MD values, and reliability indices
2. **Open `index.html`** in a web browser
3. **View the progression chart** with automatic validation and analysis
4. **Hover over data points** to see detailed information
5. **Interpret MD slope** for clinical decision-making

## Files

- `index.html` - Main HTML with clinical chart title
- `script.js` - Custom regression with confidence intervals and validation
- `style.css` - Medical visualization styling (blue line, gray bands, squares)
- `data.json` - Glaucoma test data with dates and reliability indices
- `README.md` - This documentation

## Customization

### Adjust Y-Axis Range
Edit in `script.js`:
```javascript
const yScale = d3.scaleLinear()
  .domain([-35, 5])  // Change these values
  .range([height, 0]);
```

### Change Confidence Level
Modify the t-value or z-value for different confidence levels:
```javascript
const margin = 1.96 * se;  // 1.96 for 95%, 2.576 for 99%
```

### Reliability Threshold
Adjust validation criteria:
```javascript
const reliableData = data.filter(d => 
  d.fp <= 33.3 && d.fn <= 33.3 && d.fl <= 33.3  // Change threshold
);
```

## Dependencies

- **D3.js v7** - Core visualization library
- **No external regression library** - Custom implementation included

## Browser Compatibility

Requires modern browser with:
- ES6 JavaScript support
- SVG rendering
- CSS3 features

## Medical Disclaimer

This tool is for educational and visualization purposes. Clinical decisions should be made by qualified healthcare professionals using validated medical software and considering the complete clinical picture.

## License

Free to use for educational and research purposes.
