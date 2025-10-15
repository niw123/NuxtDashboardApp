<template>
  <div class="mx-auto max-w-5xl p-6">
    <h1 class="text-2xl font-semibold mb-4">Earthquakes (past 24h)</h1>
    <p class="text-sm text-gray-500 mb-6">
      Data: USGS real-time GeoJSON feed (all magnitudes, worldwide).
    </p>

    <ClientOnly>
      <MagnitudeHistogram class="mb-10" />
      <HourlyTrend />
    </ClientOnly>
  </div>
</template>

<script setup>
// no script needed here; components fetch their own data on client
</script>

<style>
html,
body {
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial;
}
</style>