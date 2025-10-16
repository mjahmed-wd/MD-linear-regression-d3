// Custom Linear Regression Implementation with Confidence Intervals
function regressionLinear() {
  let xAccessor = d => d[0];
  let yAccessor = d => d[1];
  let domain;

  function regression(data) {
    // Extract x and y values using accessors
    const values = data.map(d => ({
      x: xAccessor(d),
      y: yAccessor(d)
    }));

    const n = values.length;
    
    // Calculate means
    const xMean = values.reduce((sum, d) => sum + d.x, 0) / n;
    const yMean = values.reduce((sum, d) => sum + d.y, 0) / n;
    
    // Calculate slope (a) and intercept (b) using least squares method
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      const xDiff = values[i].x - xMean;
      const yDiff = values[i].y - yMean;
      numerator += xDiff * yDiff;
      denominator += xDiff * xDiff;
    }
    
    const slope = numerator / denominator;
    const intercept = yMean - slope * xMean;
    
    // Calculate R² (coefficient of determination) and residuals
    let ssRes = 0; // Residual sum of squares
    let ssTot = 0; // Total sum of squares
    
    for (let i = 0; i < n; i++) {
      const predicted = slope * values[i].x + intercept;
      ssRes += Math.pow(values[i].y - predicted, 2);
      ssTot += Math.pow(values[i].y - yMean, 2);
    }
    
    const rSquared = 1 - (ssRes / ssTot);
    
    // Calculate standard error of the slope for confidence intervals
    const mse = ssRes / (n - 2); // Mean squared error
    const se = Math.sqrt(mse / denominator); // Standard error of slope
    
    // t-value for 95% confidence interval (approximation for df > 30, or lookup for smaller samples)
    const tValues = {
      3: 4.303, 4: 3.182, 5: 2.776, 6: 2.571, 7: 2.447, 8: 2.365,
      9: 2.306, 10: 2.262, 15: 2.131, 20: 2.086, 30: 2.042, Infinity: 1.96
    };
    const df = n - 2;
    const tValue = tValues[df] || tValues[df > 30 ? 'Infinity' : Math.min(...Object.keys(tValues).filter(k => k >= df))];
    
    const marginOfError = tValue * se;
    const slopeCI = marginOfError; // Confidence interval for slope
    
    // Standard error for prediction intervals (confidence bands)
    const sePrediction = Math.sqrt(mse);
    
    // Generate regression line points
    const xMin = domain ? domain[0] : d3.min(values, d => d.x);
    const xMax = domain ? domain[1] : d3.max(values, d => d.x);
    
    const regressionLine = [
      [xMin, slope * xMin + intercept],
      [xMax, slope * xMax + intercept]
    ];
    
    // Attach regression statistics to the line array
    regressionLine.a = slope;
    regressionLine.b = intercept;
    regressionLine.rSquared = rSquared;
    regressionLine.se = se;
    regressionLine.slopeCI = slopeCI;
    regressionLine.sePrediction = sePrediction;
    regressionLine.xMean = xMean;
    regressionLine.denominator = denominator;
    
    return regressionLine;
  }

  // Accessor methods (chainable)
  regression.x = function(accessor) {
    if (!arguments.length) return xAccessor;
    xAccessor = accessor;
    return regression;
  };

  regression.y = function(accessor) {
    if (!arguments.length) return yAccessor;
    yAccessor = accessor;
    return regression;
  };

  regression.domain = function(d) {
    if (!arguments.length) return domain;
    domain = d;
    return regression;
  };

  return regression;
}

// Wait for D3 to be fully loaded
if (typeof d3 === 'undefined') {
  console.error('D3.js library failed to load. Please check your internet connection.');
  document.getElementById('chart').innerHTML = '<div style="color: red; padding: 20px; text-align: center;">Error: D3.js library failed to load. Please check your internet connection and refresh the page.</div>';
} else {
  initVisualization();
}

function initVisualization() {
  // Set dimensions and margins
  const margin = { top: 40, right: 40, bottom: 80, left: 70 };
  const width = 900 - margin.left - margin.right;
  const height = 600 - margin.top - margin.bottom;

  // Create SVG element
  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Select tooltip element
  const tooltip = d3.select(".tooltip");

  // Load the JSON data
  d3.json("data.json")
    .then(data => {
      // Parse data
      data.forEach(d => {
        d.date = new Date(d.date);
        d.md = +d.md;
        d.fp = +d.fp;
        d.fn = +d.fn;
        d.fl = +d.fl;
      });

      // Sort by date
      data.sort((a, b) => a.date - b.date);

      // Data Validation: Check if at least 5 data points exist
      if (data.length < 5) {
        svg.append("text")
          .attr("x", width / 2)
          .attr("y", height / 2)
          .attr("text-anchor", "middle")
          .style("fill", "red")
          .style("font-size", "16px")
          .text("Insufficient data: At least 5 data points required for MD slope analysis");
        return;
      }

      // Filter out unreliable data points (FP, FN, FL > 33.3%)
      const reliableData = data.filter(d => d.fp <= 33.3 && d.fn <= 33.3 && d.fl <= 33.3);

      if (reliableData.length < 5) {
        svg.append("text")
          .attr("x", width / 2)
          .attr("y", height / 2)
          .attr("text-anchor", "middle")
          .style("fill", "red")
          .style("font-size", "16px")
          .text("Insufficient reliable data: Need 5+ tests with reliability indices ≤ 33.3%");
        return;
      }

      // Data Normalization: Calculate average of first 2 MD values
      const baseline = (reliableData[0].md + reliableData[1].md) / 2;
      
      // Convert dates to years from baseline
      const baselineDate = reliableData[0].date;
      
      reliableData.forEach((d, i) => {
        // Calculate years from baseline
        d.yearsFromBaseline = (d.date - baselineDate) / (365.25 * 24 * 60 * 60 * 1000);
        
        // Normalize MD values: first 2 points use baseline, rest keep original
        d.mdNormalized = i < 2 ? baseline : d.md;
      });

      // Create scales
      const xScale = d3.scaleLinear()
        .domain([0, d3.max(reliableData, d => d.yearsFromBaseline) * 1.15])
        .range([0, width]);

      const yScale = d3.scaleLinear()
        .domain([-35, 5])
        .range([height, 0]);

      // Add grid lines
      svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
          .tickSize(-height)
          .tickFormat("")
        );

      svg.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(yScale)
          .tickSize(-width)
          .tickFormat("")
        );

      // Add X axis
      svg.append("g")
        .attr("class", "axis")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).ticks(8));

      // Add Y axis
      svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(yScale).ticks(10));

      // Add X axis label
      svg.append("text")
        .attr("class", "axis-label")
        .attr("text-anchor", "middle")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .text("Time (years)");

      // Add Y axis label
      svg.append("text")
        .attr("class", "axis-label")
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -50)
        .text("MD (dB)");

      // Get actual data range
      const dataXMin = d3.min(reliableData, d => d.yearsFromBaseline);
      const dataXMax = d3.max(reliableData, d => d.yearsFromBaseline);
      const scaleXMin = 0;
      const scaleXMax = xScale.domain()[1];

      // Compute linear regression for the solid line (actual data range)
      const regressionSolid = regressionLinear()
        .x(d => d.yearsFromBaseline)
        .y(d => d.mdNormalized)
        .domain([dataXMin, dataXMax])
        (reliableData);

      // Compute regression for extrapolation (before first point - dashed)
      const regressionBefore = regressionLinear()
        .x(d => d.yearsFromBaseline)
        .y(d => d.mdNormalized)
        .domain([scaleXMin, dataXMin])
        (reliableData);

      // Compute regression for extrapolation (after last point - dashed)
      const regressionAfter = regressionLinear()
        .x(d => d.yearsFromBaseline)
        .y(d => d.mdNormalized)
        .domain([dataXMax, scaleXMax])
        (reliableData);

      // Confidence regions removed per user request

      // Add dashed regression line BEFORE data (extrapolation)
      svg.append("path")
        .datum(regressionBefore)
        .attr("class", "regression-line-dashed")
        .attr("d", d3.line()
          .x(d => xScale(d[0]))
          .y(d => yScale(d[1]))
        );

      // Add solid regression line (actual data range)
      svg.append("path")
        .datum(regressionSolid)
        .attr("class", "regression-line")
        .attr("d", d3.line()
          .x(d => xScale(d[0]))
          .y(d => yScale(d[1]))
        );

      // Add dashed regression line AFTER data (extrapolation)
      svg.append("path")
        .datum(regressionAfter)
        .attr("class", "regression-line-dashed")
        .attr("d", d3.line()
          .x(d => xScale(d[0]))
          .y(d => yScale(d[1]))
        );

      // Add data points as squares
      svg.selectAll(".data-point")
        .data(reliableData)
        .enter()
        .append("rect")
        .attr("class", "data-point")
        .attr("width", 12)
        .attr("height", 12)
        .attr("x", d => xScale(d.yearsFromBaseline) - 6)
        .attr("y", d => yScale(d.mdNormalized) - 6)
        .on("mouseover", function(event, d) {
          // Highlight this point
          d3.select(this).attr("width", 14).attr("height", 14)
            .attr("x", xScale(d.yearsFromBaseline) - 7)
            .attr("y", yScale(d.mdNormalized) - 7);
          
          // Show tooltip
          const displayDate = d.date.toLocaleDateString();
          tooltip
            .classed("visible", true)
            .html(`<strong>Date:</strong> ${displayDate}<br><strong>MD:</strong> ${d.md.toFixed(2)} dB<br><strong>Years:</strong> ${d.yearsFromBaseline.toFixed(2)}`)
            .style("left", (event.pageX + 20) + "px")
            .style("top", (event.pageY - 50) + "px");
        })
        .on("mousemove", function(event) {
          // Update tooltip position (offset to avoid covering the point)
          tooltip
            .style("left", (event.pageX + 20) + "px")
            .style("top", (event.pageY - 50) + "px");
        })
        .on("mouseout", function(event, d) {
          // Reset point size
          d3.select(this).attr("width", 12).attr("height", 12)
            .attr("x", xScale(d.yearsFromBaseline) - 6)
            .attr("y", yScale(d.mdNormalized) - 6);
          
          // Hide tooltip
          tooltip.classed("visible", false);
        });

      // Display MD Slope below the graph
      const slope = regressionSolid.a;
      const slopeCI = regressionSolid.slopeCI;
      
      svg.append("text")
        .attr("class", "md-slope-text")
        .attr("x", width / 2)
        .attr("y", height + 70)
        .attr("text-anchor", "middle")
        .html(`MD Slope: ${slope.toFixed(1)} ± ${slopeCI.toFixed(1)} dB / year (95% confidence)`)
        .style("fill", "#2563eb")
        .style("font-size", "16px")
        .style("font-weight", "600");

    })
    .catch(error => {
      console.error("Error loading the data:", error);
      // Display error message on the page
      d3.select("#chart")
        .append("div")
        .style("color", "red")
        .style("padding", "20px")
        .style("text-align", "center")
        .text("Error loading data. Please ensure data.json is in the same directory.");
    });
}
