const currencySelector = document.getElementById("currency-selector");
const periodSelector = document.getElementById("period-selector");
const colorOfChart = document.getElementById("color-of-chart");
const reloadButton = document.getElementById("reload-button");
const comparisonSelector = document.getElementById("comparison-selector");

async function loadChart() {
    const newCurrency = currencySelector.value;
    const secondCurrency = comparisonSelector.value;
    const newPeriod = periodSelector.value;
    const newColor = colorOfChart.value;
    let newLabels = [];
    let values = [];
    let primaryLabel = `${newCurrency} (vs. 1 EUR)`;
        
    //i had some issues here with my code and Google Gemini was able to help me fix it. I was trying to use the CoinGecko API to get the data for the chart, but I was not using the correct endpoint. I also had to make sure that the period was limited to 365 days for cryptocurrencies.
    if (newCurrency === "BTC" || newCurrency === "DOGE") {
        let coinId = "bitcoin";
        let days = newPeriod;
        if (newPeriod > 365) {
            days = 365;
        }
        if (newCurrency === "DOGE") {
            coinId = "dogecoin";
        }
        primaryLabel = `${newCurrency} (in USD)`;
        const response = await fetch(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`);
        const data = await response.json();

        for(let i=0; i < data.prices.length; i++) {
            const date = new Date(data.prices[i][0]).toLocaleDateString();
            newLabels.push(date);
            values.push(data.prices[i][1]);
        }

    }else{
      const startDate= new Date(Date.now() - Number(newPeriod) * 86400000).toISOString().split("T")[0];
      let url = `https://api.frankfurter.dev/v1/${startDate}..?to=${newCurrency}`;
       if(newCurrency === "EUR"){
        url = `https://api.frankfurter.dev/v1/${startDate}..?from=USD&to=EUR`;
        primaryLabel = `${newCurrency} (vs. 1 USD)`;
       }

         const response = await fetch(url);
        const data = await response.json();
        const dates = Object.keys(data.rates);
        for (let i = 0; i < dates.length; i++) {
          const date = dates[i];
          newLabels.push(date);
            values.push(data.rates[dates[i]][newCurrency]);
      
      }  
    }   

    const datasets = [{ name: primaryLabel, values: values }];
    const chartColors = [newColor];
    let chartTitle = `${primaryLabel} Historical Trend`;
    // gemini helped me structure this multi currency comparison logic
    if (secondCurrency !== "NONE" && secondCurrency !== newCurrency) {
        let compareValues = [];
        let compareLabel = `${secondCurrency} (vs. 1 EUR)`;

        if (secondCurrency === "BTC" || secondCurrency === "DOGE") {
            const coinId = secondCurrency === "DOGE" ? "dogecoin" : "bitcoin";
            const days = Number(newPeriod) > 365 ? 365 : newPeriod;
            compareLabel = `${secondCurrency} (in USD)`;
            const res = await fetch(`https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`);
            const data = await res.json();
            compareValues = data.prices.map(p => p[1]);
        } else {
            const startDate = new Date(Date.now() - Number(newPeriod) * 86400000).toISOString().split("T")[0];
            let url = `https://api.frankfurter.dev/v1/${startDate}..?from=EUR&to=${secondCurrency}`;
            if (secondCurrency === "EUR") {
                url = `https://api.frankfurter.dev/v1/${startDate}..?from=USD&to=EUR`;
                compareLabel = `${secondCurrency} (vs. 1 USD)`;
            }
            const res = await fetch(url);
            const data = await res.json();
            compareValues = Object.keys(data.rates).map(d => data.rates[d][secondCurrency]);
        }

        const minLen = Math.min(values.length, compareValues.length);
        datasets[0].values = values.slice(-minLen);
        datasets.push({ name: compareLabel, values: compareValues.slice(-minLen) });
        newLabels = newLabels.slice(-minLen);
        chartColors.push("#2563eb");
        chartTitle = `${primaryLabel} vs. ${compareLabel}`;
    }

    document.getElementById("my-chart").innerHTML = "";
    new frappe.Chart("#my-chart", {
        title: chartTitle,
        data:{
                labels: newLabels,
                datasets: datasets
        },
           type: "line",
           height: 300,
           colors: chartColors,
           axisOptions: { xIsSeries: true}
    });
}     /*calculator function added */
  // I used Google Gemini to help connect the CoinGecko  endpoint to calculate the live USD-to-crypto conversion

document.getElementById("calc-button").addEventListener("click", async () => {
        const coin = document.getElementById("coin-calculation").value;
        const amount = document.getElementById("calculate-amount").value;
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=usd`);
        const data = await res.json();
        const coins = (amount / data[coin].usd).toFixed(5);
        document.getElementById("calc-result").textContent = `${amount} USD = ${coins} ${coin}`;
});
    reloadButton.addEventListener("click", loadChart);
    loadChart();