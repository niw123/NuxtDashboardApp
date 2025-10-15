<template>
    <div>
        <h2 class="text-xl font-medium mb-2">Quakes per hour</h2>
        <div ref="chartEl" class="w-full h-[360px] border border-solid rounded-[8px]" />
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as d3 from 'd3'
const FEED = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson'

const chartEl = ref(null)
let resizeHandler

function groupPerHour(features) {
    const byHour = d3.rollup(
        features,
        v => v.length,
        f => {
            const t = new Date(f.properties.time)
            t.setMinutes(0, 0, 0)
            return +t
        }
    )
    const rows = Array.from(byHour, ([t, count]) => ({ t: new Date(+t), count }))
        .sort((a, b) => a.t - b.t)

    // fill missing hours (visual continuity)
    if (rows.length) {
        const filled = []
        const start = new Date(rows[0].t)
        const end = new Date(rows[rows.length - 1].t)
        for (let d = new Date(start); d <= end; d.setHours(d.getHours() + 1)) {
            const found = rows.find(r => +r.t === +d)
            filled.push(found || { t: new Date(d), count: 0 })
        }
        return filled
    }
    return rows
}

function draw(rows) {
    const host = chartEl.value
    host.innerHTML = ''

    const { width, height } = host.getBoundingClientRect()
    const margin = { top: 20, right: 20, bottom: 40, left: 48 }
    const w = width - margin.left - margin.right
    const h = height - margin.top - margin.bottom

    const svg = d3.select(host).append('svg').attr('width', width).attr('height', height)
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    const x = d3.scaleUtc().domain(d3.extent(rows, d => d.t)).range([0, w])
    const y = d3.scaleLinear().domain([0, d3.max(rows, d => d.count)]).nice().range([h, 0])

    g.append('g').attr('transform', `translate(0,${h})`).attr('class', 'axis')
        .call(d3.axisBottom(x).ticks(d3.utcHour.every(2)).tickFormat(d3.utcFormat('%H:%M')))
    g.append('g').attr('class', 'axis').call(d3.axisLeft(y).ticks(5))

    const line = d3.line().x(d => x(d.t)).y(d => y(d.count))
    g.append('path').datum(rows).attr('fill', 'none').attr('stroke-width', 2).attr('d', line)

    // circles for hover
    const tip = d3.select('body').append('div')
        .style('position', 'absolute').style('pointer-events', 'none')
        .style('padding', '6px 8px').style('background', '#111827').style('color', '#fff')
        .style('border-radius', '6px').style('font-size', '12px').style('opacity', 0)

    g.selectAll('circle').data(rows).join('circle')
        .attr('cx', d => x(d.t)).attr('cy', d => y(d.count)).attr('r', 3)
        .on('mousemove', (ev, d) => {
            tip.style('left', `${ev.pageX}px`).style('top', `${ev.pageY}px`).style('opacity', 1)
                .html(`${d3.utcFormat('%H:%M')(d.t)} — <strong>${d.count}</strong> quakes`)
        })
        .on('mouseleave', () => tip.style('opacity', 0))
}

onMounted(async () => {
    const res = await fetch(FEED)
    const geo = await res.json()
    const features = geo.features || []
    const rows = groupPerHour(features)

    const render = () => draw(rows)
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