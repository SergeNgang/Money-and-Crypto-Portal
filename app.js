const currencySelector = document.getElementById("currency-selector");
const periodSelector = document.getElementById("period-selector");
const colorOfChart = document.getElementById("color-of-chart");
const reloadButton = document.getElementById("reload-button");

async function loadChart() {
    const newCurrency = currencySelector.value;
    const newPeriod = periodSelector.value;
    const newColor = colorOfChart.value;
    let newLabels = [];
    let values = [];
        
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
    document.getElementById("my-chart").innerHTML = "";
    new frappe.Chart("#my-chart", {
        title: newCurrency + "Historical Trend",
        data:{
                labels: newLabels,
                datasets:[{name: newCurrency, values: values}]
        },
           type: "line",
           height: 300,
           colors: [newColor],
           axisOptions: { xIsSeries: true}
    });
 
}
 reloadButton.addEventListener("click", loadChart);
 loadChart();