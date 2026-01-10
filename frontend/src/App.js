import React, { useState } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import "./App.css";

function App() {
  const [review, setReview] = useState("");
  const [result, setResult] = useState(null);

  const analyzeSentiment = async () => {
    if (!review.trim()) return;

    const response = await axios.post("http://127.0.0.1:5000/predict", {
      review: review,
    });

    setResult(response.data);
  };

  const pieData = result
    ? [
        { name: "Positive", value: result.positive },
        { name: "Negative", value: result.negative },
        { name: "Neutral", value: result.neutral },
      ]
    : [];

  const colors = ["#4CAF50", "#F44336", "#FFC107"];

  return (
    <div className="container">
      <h1>AI Customer Sentiment Analyzer</h1>

      <textarea
        placeholder="Enter customer review..."
        value={review}
        onChange={(e) => setReview(e.target.value)}
      />

      <button onClick={analyzeSentiment}>Analyze Sentiment</button>

      {result && (
        <>
          <h2>Predicted Sentiment: {result.label}</h2>

          <div className="charts">
            <PieChart width={300} height={300}>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={100}>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={colors[index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>

            <BarChart width={300} height={300} data={pieData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Bar dataKey="value" />
            </BarChart>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
