<template>
  <div v-for="city in citiesStore.savedCities" :key="city.id">
    <CityCard :city="city" @click="goToCityView(city)" />
  </div>

  <p v-if="citiesStore.savedCities.length === 0">
    No locations added. To start tracking a location, search in
    the field above.
  </p>
</template>

<script setup>
import axios from "axios";
import { useRouter } from "vue-router";
import CityCard from "./CityCard.vue";
import { getWeatherInfo } from "../utils/weatherUtils";
import { useCitiesStore } from "../stores/useCitiesStore"; // استيراد Store

const citiesStore = useCitiesStore(); // استخدام Store
const router = useRouter();

// Fetch weather data for each saved city
const fetchWeatherForCities = async () => {
  for (let i = 0; i < citiesStore.savedCities.length; i++) {
    const city = citiesStore.savedCities[i];
    if (!city.weather) { // only fetch if we don't have weather data yet
      try {
        const response = await axios.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${city.coords.lat}&longitude=${city.coords.lng}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`
        );
        
        const data = response.data;
        citiesStore.savedCities[i].weather = {
          main: { temp: data.current.temperature_2m },
          weather: [getWeatherInfo(data.current.weather_code)]
        };
      } catch (err) {
        console.error(`Error fetching weather for ${city.city}:`, err);
      }
    }
  }
};
await fetchWeatherForCities();

/**
 * Navigates to city view page for a specific city
 * @param {Object} city - City object to view
 */
const goToCityView = (city) => {
  router.push({
    name: "cityView",
    params: { state: city.state, city: city.city },
    query: {
      id: city.id,
      lat: city.coords.lat,
      lng: city.coords.lng,
    },
  });
};
</script>
