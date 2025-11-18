// app.js

// localStorage key 設定
const STORAGE_KEY_BIRTHDAY = "meiliBirthday";
const STORAGE_KEY_RESULT = "meiliResult";

document.addEventListener("DOMContentLoaded", () => {
  const birthdayInput = document.getElementById("birthday");
  const calcBtn = document.getElementById("calcBtn");
  const resetBtn = document.getElementById("resetBtn");

  const resultSection = document.getElementById("resultSection");
  const dogAgeText = document.getElementById("dogAgeText");
  const humanAgeText = document.getElementById("humanAgeText");
  const extraText = document.getElementById("extraText");

  // 限制日期不能超過今天
  const todayStr = new Date().toISOString().split("T")[0];
  birthdayInput.max = todayStr;

  // --- 初始化：從 localStorage 還原 ---
  restoreFromStorage();

  // 綁定事件
  calcBtn.addEventListener("click", () => {
    if (!birthdayInput.value) {
      alert("請先選擇妙麗的生日喔！");
      return;
    }
    const birthday = new Date(birthdayInput.value);
    const today = getTodayWithoutTime();

    if (birthday > today) {
      alert("生日不能晚於今天！");
      return;
    }

    const { dogAgeTextValue, humanAgeTextValue, extraTextValue } =
      calculateAgeTexts(birthday, today);

    // 更新畫面
    dogAgeText.textContent = dogAgeTextValue;
    humanAgeText.textContent = humanAgeTextValue;
    extraText.textContent = extraTextValue;
    resultSection.classList.remove("hidden");

    // 寫入 localStorage
    saveToStorage({
      birthday: birthdayInput.value,
      dogAgeTextValue,
      humanAgeTextValue,
      extraTextValue,
    });
  });

  resetBtn.addEventListener("click", () => {
    if (!confirm("確定要清除生日與計算結果嗎？")) {
      return;
    }

    birthdayInput.value = "";
    resultSection.classList.add("hidden");
    dogAgeText.textContent = "";
    humanAgeText.textContent = "";
    extraText.textContent = "";

    localStorage.removeItem(STORAGE_KEY_BIRTHDAY);
    localStorage.removeItem(STORAGE_KEY_RESULT);
  });

  // ----------------- Functions -----------------

  /**
   * 取今天（只取日期，不含時間）
   */
  function getTodayWithoutTime() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  /**
   * 計算狗齡與換算成人類歲數，回傳要顯示的文字
   * 公式示意：
   *   1 歲 ≒ 人類 15 歲
   *   2 歲 ≒ 人類 24 歲
   *   2 歲以上：24 + (狗齡 - 2) * 4
   */
  function calculateAgeTexts(birthday, today) {
    const diffMs = today - birthday;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // 狗齡（年 / 月）
    const dogYearsFloat = diffDays / 365.25;
    const dogYears = Math.floor(dogYearsFloat);
    const dogMonths = Math.round((dogYearsFloat - dogYears) * 12);

    // 人類歲數換算
    let humanYears;
    if (dogYearsFloat <= 0) {
      humanYears = 0;
    } else if (dogYearsFloat <= 1) {
      humanYears = 15 * dogYearsFloat;
    } else if (dogYearsFloat <= 2) {
      humanYears = 15 + 9 * (dogYearsFloat - 1); // 1~2 歲之間線性補間
    } else {
      humanYears = 24 + (dogYearsFloat - 2) * 4;
    }

    const dogAgeTextValue =
      dogYears <= 0 && dogMonths <= 0
        ? "妙麗還是小寶寶，還不到一個月大！"
        : `妙麗現在大約 ${dogYears} 歲 ${dogMonths} 個月。`;

    const humanAgeTextValue = `換算成人類年齡，大約是 ${
      humanYears < 1 ? humanYears.toFixed(1) : humanYears.toFixed(1)
    } 歲。`;

    const extraTextValue = `從 ${formatDate(
      birthday
    )} 到今天，妙麗已經陪你走過約 ${diffDays} 天。`;

    return { dogAgeTextValue, humanAgeTextValue, extraTextValue };
  }

  /**
   * 將日期格式化為 yyyy-MM-dd
   */
  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /**
   * 將目前資料存入 localStorage
   */
  function saveToStorage(payload) {
    const { birthday, dogAgeTextValue, humanAgeTextValue, extraTextValue } =
      payload;

    localStorage.setItem(STORAGE_KEY_BIRTHDAY, birthday);

    const resultData = {
      dogAgeTextValue,
      humanAgeTextValue,
      extraTextValue,
    };
    localStorage.setItem(STORAGE_KEY_RESULT, JSON.stringify(resultData));
  }

  /**
   * 從 localStorage 還原資料
   */
  function restoreFromStorage() {
    const birthday = localStorage.getItem(STORAGE_KEY_BIRTHDAY);
    const resultJson = localStorage.getItem(STORAGE_KEY_RESULT);

    if (birthday) {
      birthdayInput.value = birthday;
    }

    if (birthday && resultJson) {
      try {
        const data = JSON.parse(resultJson);
        dogAgeText.textContent = data.dogAgeTextValue || "";
        humanAgeText.textContent = data.humanAgeTextValue || "";
        extraText.textContent = data.extraTextValue || "";

        if (
          data.dogAgeTextValue ||
          data.humanAgeTextValue ||
          data.extraTextValue
        ) {
          resultSection.classList.remove("hidden");
        }
      } catch (e) {
        console.warn("解析 meiliResult 失敗，清除舊資料。", e);
        localStorage.removeItem(STORAGE_KEY_RESULT);
      }
    }
  }
});
