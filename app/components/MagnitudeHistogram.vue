<template>
    <div>
        <h2 class="text-xl font-medium mb-2">Magnitude distribution</h2>
        <div ref="chartEl" class="w-100 h-[360px] border border-solid border-[#eee] rounded-[8px]" />
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as d3 from 'd3'
import { UsgsCollection } from '../../types/global';

// USGS last-24h GeoJSON “all magnitudes”
const FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson'

const chartEl = ref(null)
let resizeHandler

function binMag(features) {
    // bucket mags like 0–1, 1–2, ...
    const mags = features.map(f => +f.properties.mag || 0)
    const extent = d3.extent(mags)
    const x = d3.scaleLinear().domain([Math.floor(extent[0] ?? 0), Math.ceil(extent[1] ?? 6)]).nice()
    const bins = d3.bin().domain(x.domain()).thresholds(x.ticks(12))(mags)
    return { bins, x }
}

function draw(features) {
    const host = chartEl.value
    host.innerHTML = ''

    const { width, height } = host.getBoundingClientRect()
    const margin = { top: 24, right: 24, bottom: 48, left: 48 }
    // const w = width - margin.left - margin.right
    const h = height - margin.top - margin.bottom

    const svg = d3.select(host).append('svg').attr('width', width).attr('height', height)
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    const { bins, x } = binMag(features)
    const y = d3.scaleLinear().domain([0, d3.max(bins, d => d.length)]).nice().range([h, 0])

    const xAxis = d3.axisBottom(x)
    const yAxis = d3.axisLeft(y).ticks(5)

    g.append('g').attr('transform', `translate(0,${h})`).attr('class', 'axis').call(xAxis)
    g.append('g').attr('class', 'axis').call(yAxis)

    const bar = g.selectAll('rect').data(bins).join('rect')
        .attr('x', d => Math.max(0, x(d.x0)))
        .attr('width', d => Math.max(0, x(d.x1) - x(d.x0) - 2))
        .attr('y', h)
        .attr('height', 0)

    bar.transition().duration(600)
        .attr('y', d => y(d.length))
        .attr('height', d => h - y(d.length))

    // labels
    g.selectAll('text.count').data(bins).join('text')
        .attr('class', 'count')
        .attr('x', d => (x(d.x0) + x(d.x1)) / 2)
        .attr('y', d => y(d.length) - 6)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px')
        .attr('fill', '#666')
        .text(d => d.length || '')
}

onMounted(async () => {
    // fetch on client (avoids SSR DOM issues)
    const res = await fetch(FEED)
    const geo: UsgsCollection = await res.json()
    const features = geo.features || []

    const render = () => draw(features)
    render()

    resizeHandler = () => render()
    window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeHandler)
})
</script>

<style scoped>
.axis text {
    fill: #6b7280;
    font-size: 12px;
}

.axis path,
.axis line {
    stroke: #e5e7eb;
}
</style>