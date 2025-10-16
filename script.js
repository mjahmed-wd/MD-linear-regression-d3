// Custom Linear Regression Implementation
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
    
    // Calculate R² (coefficient of determination)
    let ssRes = 0; // Residual sum of squares
    let ssTot = 0; // Total sum of squares
    
    for (let i = 0; i < n; i++) {
      const predicted = slope * values[i].x + intercept;
      ssRes += Math.pow(values[i].y - predicted, 2);
      ssTot += Math.pow(values[i].y - yMean, 2);
    }
    
    const rSquared = 1 - (ssRes / ssTot);
    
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
  const margin = { top: 40, right: 40, bottom: 60, left: 70 };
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
    // Parse data to ensure numeric values
    data.forEach(d => {
      d.x = +d.x;
      d.y = +d.y;
    });

    // Create scales
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.x) * 1.1])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.y) * 1.1])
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
      .call(d3.axisBottom(xScale));

    // Add Y axis
    svg.append("g")
      .attr("class", "axis")
      .call(d3.axisLeft(yScale));

    // Add X axis label
    svg.append("text")
      .attr("class", "axis-label")
      .attr("text-anchor", "middle")
      .attr("x", width / 2)
      .attr("y", height + 45)
      .text("X Axis");

    // Add Y axis label
    svg.append("text")
      .attr("class", "axis-label")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -50)
      .text("Y Axis");

    // Get actual data range
    const dataXMin = d3.min(data, d => d.x);
    const dataXMax = d3.max(data, d => d.x);
    const scaleXMin = 0;
    const scaleXMax = dataXMax * 1.1;

    // Compute linear regression for the solid line (actual data range)
    const regressionSolid = regressionLinear()
      .x(d => d.x)
      .y(d => d.y)
      .domain([dataXMin, dataXMax])
      (data);

    // Compute regression for extrapolation (before first point - dashed)
    const regressionBefore = regressionLinear()
      .x(d => d.x)
      .y(d => d.y)
      .domain([scaleXMin, dataXMin])
      (data);

    // Compute regression for extrapolation (after last point - dashed)
    const regressionAfter = regressionLinear()
      .x(d => d.x)
      .y(d => d.y)
      .domain([dataXMax, scaleXMax])
      (data);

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

    // Use the solid regression stats for the legend
    const regression = regressionSolid;

    // Add data points
    svg.selectAll(".data-point")
      .data(data)
      .enter()
      .append("circle")
      .attr("class", "data-point")
      .attr("cx", d => xScale(d.x))
      .attr("cy", d => yScale(d.y))
      .attr("r", 6)
      .on("mouseover", function(event, d) {
        // Show tooltip
        tooltip
          .classed("visible", true)
          .html(`<strong>X:</strong> ${d.x.toFixed(2)}<br><strong>Y:</strong> ${d.y.toFixed(2)}`)
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 15) + "px");
      })
      .on("mousemove", function(event) {
        // Update tooltip position
        tooltip
          .style("left", (event.pageX + 15) + "px")
          .style("top", (event.pageY - 15) + "px");
      })
      .on("mouseout", function() {
        // Hide tooltip
        tooltip.classed("visible", false);
      });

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

