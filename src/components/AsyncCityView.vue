<template>
  <div class="flex flex-col flex-1 items-center">
    <!-- Banner -->
    <div
      v-if="route.query.preview"
      class="text-white p-4 bg-weather-secondary w-full text-center"
    >
      <p>
        You are currently previewing this city, click the "+"
        icon to start tracking this city.
      </p>
    </div>
    <!-- Weather Overview -->
    <div class="flex flex-col items-center text-white py-12">
      <h1 class="text-4xl mb-2">{{ route.params.city }}</h1>
      <p class="text-sm mb-12">
        {{
          new Date(weatherData.currentTime).toLocaleDateString(
            "en-us",
            {
              weekday: "short",
              day: "2-digit",
              month: "long",
            }
          )
        }}
        {{
          new Date(weatherData.currentTime).toLocaleTimeString(
            "en-us",
            {
              timeStyle: "short",
            }
          )
        }}
      </p>
      <p class="text-8xl mb-8">
        {{ Math.round(weatherData.current.temp) }}°
      </p>
      <p>
        Feels like
        {{ Math.round(weatherData.current.feels_like) }}°
      </p>
      <p class="capitalize">
        {{ weatherData.current.weather[0].description }}
      </p>
      <img
        class="w-[150px] h-auto"
        :src="
          `https://openweathermap.org/img/wn/${weatherData.current.weather[0].icon}@2x.png`
        "
        alt=""
      />
      
      <!-- Add City Button -->
      <button
        v-if="route.query.preview && !citiesStore.isCitySaved(route.query.lat, route.query.lng)"
        @click="addCityToStore"
        class="mt-6 px-6 py-2 bg-weather-secondary rounded-lg text-white hover:opacity-80 transition-opacity"
      >
        <i class="fa-solid fa-plus mr-2"></i> Add City
      </button>
    </div>

    <hr class="border-white border-opacity-10 border w-full" />

    <!-- Hourly Weather -->
    <div class="max-w-screen-md w-full py-12">
      <div class="mx-8 text-white">
        <h2 class="mb-4">Hourly Weather</h2>
        <div class="flex gap-10 overflow-x-scroll">
          <div
            v-for="(hourData, index) in weatherData.hourly"
            :key="index"
            class="flex flex-col gap-4 items-center"
          >
            <p class="whitespace-nowrap text-md">
              {{
                new Date(
                  hourData.currentTime
                ).toLocaleTimeString("en-us", {
                  hour: "numeric",
                })
              }}
            </p>
            <img
              class="w-auto h-[50px] object-cover"
              :src="
                `https://openweathermap.org/img/wn/${hourData.weather[0].icon}@2x.png`
              "
              alt=""
            />
            <p class="text-xl">
              {{ Math.round(hourData.temp) }}°
            </p>
          </div>
        </div>
      </div>
    </div>

    <hr class="border-white border-opacity-10 border w-full" />

    <!-- Weekly Weather -->
    <div class="max-w-screen-md w-full py-12">
      <div class="mx-8 text-white">
        <h2 class="mb-4">7 Day Forecast</h2>
        <div
          v-for="(day, index) in weatherData.daily"
          :key="index"
          class="flex items-center"
        >
          <p class="flex-1">
            {{
              new Date(day.dt * 1000).toLocaleDateString(
                "en-us",
                {
                  weekday: "long",
                }
              )
            }}
          </p>
          <img
            class="w-[50px] h-[50px] object-cover"
            :src="
              `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`
            "
            alt=""
          />
          <div class="flex gap-2 flex-1 justify-end">
            <p>H: {{ Math.round(day.temp.max) }}</p>
            <p>L: {{ Math.round(day.temp.min) }}</p>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="!route.query.preview"
      class="flex items-center gap-2 py-12 text-white cursor-pointer duration-150 hover:text-red-500"
      @click="removeCityFromStore"
    >
      <i class="fa-solid fa-trash"></i>
      <p>Remove City</p>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import { getWeatherInfo } from "../utils/weatherUtils";
import { useCitiesStore } from "../stores/useCitiesStore"; // استيراد Store

const route = useRoute();
const router = useRouter();
const citiesStore = useCitiesStore(); // استخدام Store

/**
 * Fetches weather data from Open-Meteo API and transforms it for the app
 * @returns {Object} Transformed weather data
 */
const getWeatherData = async () => {
  try {
    const lat = route.query.lat;
    const lon = route.query.lng;
    
    // Fetch weather data from Open-Meteo API
    const response = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&temperature_unit=fahrenheit&wind_speed_unit=mph`
    );
    
    const data = response.data;
    
    // Transform API response to match our app's expected data structure
    const transformed = {
      currentTime: new Date().toISOString(),
      current: {
        temp: data.current.temperature_2m,
        feels_like: data.current.apparent_temperature,
        weather: [getWeatherInfo(data.current.weather_code)]
      },
      hourly: data.hourly.time.map((time, index) => ({
        dt: new Date(time).getTime() / 1000,
        currentTime: time,
        temp: data.hourly.temperature_2m[index],
        weather: [getWeatherInfo(data.hourly.weather_code[index])]
      })).slice(0, 24), // Limit to first 24 hours for display
      daily: data.daily.time.map((time, index) => ({
        dt: new Date(time).getTime() / 1000,
        temp: {
          max: data.daily.temperature_2m_max[index],
          min: data.daily.temperature_2m_min[index]
        },
        weather: [getWeatherInfo(data.daily.weather_code[index])]
      }))
    };
    
    return transformed;
  } catch (err) {
    console.error("Error fetching weather data:", err);
    return null;
  }
};

const weatherData = await getWeatherData();

/**
 * Adds city to saved cities store
 */
const addCityToStore = () => {
  const [city, state] = route.params.city.split(",");
  citiesStore.addCity({
    city: city.trim(),
    state: route.params.state,
    coords: {
      lat: Number(route.query.lat),
      lng: Number(route.query.lng)
    }
  });
  // Remove preview mode after adding
  router.replace({
    query: {
      ...route.query,
      preview: undefined
    }
  });
};

/**
 * Removes city from saved cities store and navigates home
 */
const removeCityFromStore = () => {
  citiesStore.removeCity(route.query.id);
  router.push({
    name: "home",
  });
};
</script>
