# D3 Linear Regression Visualization

An interactive D3.js visualization demonstrating linear regression with a **custom implementation** of the regression algorithm (no external d3-regression library needed).

## Features

✨ **Custom Linear Regression Implementation** - Built from scratch using the least squares method  
✨ **Smart Line Rendering** - Solid line for fitted data range, dashed lines for extrapolation  
✨ **Interactive Tooltips** - Hover over data points to see exact coordinates  
✨ **Regression Statistics** - Displays equation (y = mx + b) and R² value  
✨ **Visual Feedback** - Data points change color and size on hover  
✨ **Professional Styling** - Modern UI with smooth transitions and grid lines  

## Files

- `index.html` - Main HTML file with D3.js CDN
- `script.js` - Custom regression implementation and visualization logic
- `style.css` - Styling for the graph, tooltips, and legend
- `data.json` - Sample data points (18 points with linear trend)

## How It Works

### Smart Line Rendering

The regression line uses three segments for better visual clarity:

1. **Dashed line (before data)** - Extrapolation from scale minimum to first data point
2. **Solid line (fitted data)** - Regression line through actual data range (min x to max x)
3. **Dashed line (after data)** - Extrapolation from last data point to scale maximum

This approach clearly distinguishes between:
- **Fitted values** (solid) - where the model has actual data
- **Predictions** (dashed) - extrapolation beyond the data range

### Custom `regressionLinear()` Function

The custom implementation calculates linear regression using the **least squares method**:

#### 1. Calculate Means
```javascript
xMean = Σx / n
yMean = Σy / n
```

#### 2. Calculate Slope (a) and Intercept (b)
```javascript
slope = Σ((x - xMean) * (y - yMean)) / Σ((x - xMean)²)
intercept = yMean - slope * xMean
```

#### 3. Calculate R² (Coefficient of Determination)
```javascript
SSres = Σ(y - predicted)²  // Residual sum of squares
SStot = Σ(y - yMean)²      // Total sum of squares
R² = 1 - (SSres / SStot)
```

### API

The custom function mimics the d3-regression API:

```javascript
const regression = regressionLinear()
  .x(d => d.x)              // X accessor function
  .y(d => d.y)              // Y accessor function
  .domain([min, max])       // Optional domain for the regression line
  (data);                   // Apply to data

// Returns array of [x, y] points with attached properties:
regression.a         // slope
regression.b         // intercept
regression.rSquared  // R² value
```

## Usage

1. Open `index.html` in a web browser
2. The graph will automatically load data from `data.json`
3. Hover over data points to see their values
4. View the regression equation and R² in the legend box

## Customization

### Change Data
Edit `data.json` with your own data points:
```json
[
  {"x": 1, "y": 2.5},
  {"x": 2, "y": 4.8},
  ...
]
```

### Modify Styling
Edit `style.css` to change:
- Colors (data points, regression line, background)
- Sizes (chart dimensions, point radius)
- Tooltips and legend appearance

### Adjust Visualization
Edit `script.js` to modify:
- Chart dimensions (`width`, `height`, `margin`)
- Axis labels
- Number formatting (`.toFixed()` values)
- Scale domains

## Mathematical Background

**Linear Regression** finds the best-fitting straight line through data points by minimizing the sum of squared residuals (differences between observed and predicted values).

**R² Value** indicates how well the regression line fits the data:
- R² = 1: Perfect fit
- R² = 0: No correlation
- Higher R² = Better fit

## Dependencies

- **D3.js v7** - For DOM manipulation, scales, and SVG rendering
- **No external regression library** - Custom implementation included

## Browser Compatibility

Works in all modern browsers that support:
- ES6 JavaScript (arrow functions, template literals)
- SVG
- CSS3

## License

Free to use and modify for educational purposes.

