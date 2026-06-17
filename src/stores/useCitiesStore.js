import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { uid } from "uid"; // نستخدم حزمة uid الموجودة لتوليد معرفات فريدة

/**
 * Store لإدارة المدن المحفوظة
 */
export const useCitiesStore = defineStore("cities", () => {
  // الحالة (State): قائمة المدن
  const savedCities = ref([]);

  // تحميل المدن من localStorage عند تشغيل Store
  const loadCities = () => {
    const saved = localStorage.getItem("savedCities");
    if (saved) {
      savedCities.value = JSON.parse(saved);
    }
  };

  // حفظ المدن في localStorage تلقائيًا عند تغييرها
  watch(savedCities, (newCities) => {
    localStorage.setItem("savedCities", JSON.stringify(newCities));
  }, { deep: true }); // deep: true لمراقبة التغييرات داخل الكائنات

  // الإجراءات (Actions):
  /**
   * إضافة مدينة جديدة إلى القائمة
   * @param {Object} cityData - بيانات المدينة (city, state, coords)
   */
  const addCity = (cityData) => {
    const newCity = {
      id: uid(), // توليد معرف فريد
      ...cityData
    };
    savedCities.value.push(newCity);
  };

  /**
   * حذف مدينة من القائمة
   * @param {string} cityId - معرف المدينة المراد حذفها
   */
  const removeCity = (cityId) => {
    savedCities.value = savedCities.value.filter(
      (city) => city.id !== cityId
    );
  };

  /**
   * التحقق من إضافة المدينة من قبل
   * @param {number} lat - خط العرض
   * @param {number} lng - خط الطول
   * @returns {boolean}
   */
  const isCitySaved = (lat, lng) => {
    return savedCities.value.some(
      (city) => city.coords.lat === lat && city.coords.lng === lng
    );
  };

  // تحميل المدن عند إنشاء Store
  loadCities();

  // إرجاع الحالة والإجراءات للاستخدام في المكونات
  return {
    savedCities,
    addCity,
    removeCity,
    isCitySaved,
    loadCities
  };
});
