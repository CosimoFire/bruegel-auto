/* Mappa coropletica delle regioni italiane (NUTS 2) – Radar QN.
   RegMap.draw({ fig, host, w, geo, fill(id), tip(id), aria, tipObj, phase }) */
(function () {
  function draw(o) {
    var host = d3.select(o.host);
    host.select("svg").remove();
    var proj = d3.geoMercator().fitWidth(o.w, o.geo);
    var path = d3.geoPath(proj);
    var b = path.bounds(o.geo);
    var h = Math.ceil(b[1][1]) + 2;
    var svg = host.append("svg").attr("width", o.w).attr("height", h).attr("viewBox", [0, 0, o.w, h])
      .attr("role", "img").attr("aria-label", o.aria);
    svg.append("title").text(o.aria);
    var defs = svg.append("defs");
    var pid = "hatch-" + Math.random().toString(36).slice(2, 7);
    var pt = defs.append("pattern").attr("id", pid).attr("width", 5).attr("height", 5).attr("patternUnits", "userSpaceOnUse").attr("patternTransform", "rotate(45)");
    pt.append("rect").attr("width", 5).attr("height", 5).style("fill", "var(--bg)");
    pt.append("line").attr("x1", 0).attr("x2", 0).attr("y1", 0).attr("y2", 5).style("stroke", "var(--grey-4)").attr("stroke-width", 1.4);
    var paths = svg.append("g").selectAll("path").data(o.geo.features).join("path")
      .attr("class", "reg").attr("d", path)
      .style("fill", function (f) { return o.fill(f.properties.id) || "url(#" + pid + ")"; });
    if (o.phase === "pre") paths.style("opacity", 0);
    if (o.phase === "play") paths.style("opacity", 0).transition().delay(function (f, i) { return i * 25; }).duration(600).style("opacity", 1)
      .on("end", function () { d3.select(this).style("opacity", null); });

    var fig = d3.select(o.fig), tip = o.tipObj;
    function on(e, f) {
      var id = f.properties.id;
      fig.selectAll(".reg").classed("is-off", function (g) { return g.properties.id !== id; }).classed("is-hover", function (g) { return g.properties.id === id; });
      var p = d3.pointer(e, o.fig);
      tip.show(o.tip(id), p[0], p[1]);
    }
    function off() { fig.selectAll(".reg").classed("is-off", false).classed("is-hover", false); tip.hide(); }
    paths.on("pointerenter pointermove", function (e, f) { if (e.pointerType !== "touch") on(e, f); })
      .on("pointerleave", function (e) { if (e.pointerType !== "touch") off(); })
      .on("pointerdown", function (e, f) { if (e.pointerType === "touch") { on(e, f); e.stopPropagation(); } });
    R_dismiss(o.fig, off);
    return paths;
  }
  var bound = new WeakSet();
  function R_dismiss(node, fn) { if (bound.has(node)) { node.__off = fn; return; } bound.add(node); node.__off = fn; Radar.dismissOutside(node, function () { node.__off(); }); }
  window.RegMap = { draw: draw };
})();
