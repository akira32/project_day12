// script.js

document.addEventListener("DOMContentLoaded", () => {
  const birthdayInput = document.getElementById("birthday");
  const calculateBtn = document.getElementById("calculateBtn");
  const resultDiv = document.getElementById("result");

  calculateBtn.addEventListener("click", () => {
    const birthdayValue = birthdayInput.value;

    if (!birthdayValue) {
      showError("請先輸入妙麗的生日～");
      return;
    }

    const birthDate = new Date(birthdayValue);
    const today = new Date();

    // 檢查是否為未來日期
    if (birthDate > today) {
      showError("生日不能是未來的日期喔！");
      return;
    }

    const dogAgeYears = calculateAgeInYears(birthDate, today); // 以年為單位（含小數）
    const humanAge = convertDogToHumanAge(dogAgeYears);

    const dogAgeDisplay = dogAgeYears.toFixed(1); // 例如 3.4 歲
    const humanAgeDisplay = humanAge.toFixed(1);//Math.round(humanAge); // 四捨五入成人類整數年齡

    resultDiv.innerHTML = `
      <p>妙麗現在大約 <strong>${dogAgeDisplay}</strong> 歲狗年齡。</p>
      <p>換算成人類年齡約 <strong>${humanAgeDisplay}</strong> 歲。</p>
    `;
  });

  /**
   * 依據生日與今天日期，計算實際年齡（年，含小數）
   * @param {Date} birthDate
   * @param {Date} today
   * @returns {number}
   */
  function calculateAgeInYears(birthDate, today) {
    const diffMs = today.getTime() - birthDate.getTime();
    const msPerYear = 1000 * 60 * 60 * 24 * 365.25;
    return diffMs / msPerYear;
  }

  /**
   * 依公式將狗年齡換算成人類年齡
   * 狗 1 歲 = 人類 15 歲
   * 狗 2 歲 = 人類 24 歲
   * 狗 2 歲以上，每 +1 歲 ≈ 人類 +4 歲
   * @param {number} dogYears
   * @returns {number}
   */
  function convertDogToHumanAge(dogYears) {
    if (dogYears <= 0) return 0;

    if (dogYears <= 1) {
      // 0~1 歲之間線性換算
      return dogYears * 15;
    } else if (dogYears <= 2) {
      // 1~2 歲之間從 15 歲線性走到 24 歲
      const extra = dogYears - 1;
      return 15 + extra * 9; // (24 - 15) = 9
    } else {
      // 大於 2 歲：24 歲 + 後面每年 4 歲
      const extra = dogYears - 2;
      return 24 + extra * 4;
    }
  }

  function showError(message) {
    resultDiv.innerHTML = `<p class="error">${message}</p>`;
  }
});
