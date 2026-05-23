export class FraudDetectionML {
  constructor() {
    // These weights represent a trained logistic regression model.
    // In a real scenario, these would be loaded from a trained model file (.pkl, .h5, etc.)
    // W1: Amount (higher amount -> higher fraud risk)
    // W2: Hour (unusual hours -> higher fraud risk)
    // W3: Receiver History (new receiver -> higher fraud risk)
    this.weights = {
      amount: 0.75, // Slightly tuned for better balance
      hour: 0.6, // Positive: directly encode unusual hour risk
      history: -0.85, // Negative: more history reduces risk
    };
    this.bias = -1.2; // Adjusted base threshold for better calibration
  }

  // Sigmoid activation function
  sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
  }

  // Normalize inputs to a 0-1 scale to feed into the model
  normalize(amount, hour, historyCount) {
    // Amount: log-scale normalization for better handling of large transfers
    // Typical safe transfer: ₹5,000; above ₹50,000 is high-risk
    const normAmount = Math.log(amount + 1) / Math.log(50000 + 1);
    
    // Hour: curved risk scoring for unusual hours
    // Peak risk at 0-6 AM (sleep hours), lowest risk at 9-17 (business hours)
    let hourRisk = 0;
    if (hour >= 0 && hour <= 6) {
      // Steep curve for unusual hours: 0-6 AM gets 0.7-1.0 risk
      hourRisk = 0.7 + (6 - hour) / 10;
    } else if (hour >= 7 && hour <= 8) {
      // Morning transition: moderate risk
      hourRisk = 0.4;
    } else if (hour >= 9 && hour <= 17) {
      // Business hours: minimal risk
      hourRisk = 0.1;
    } else if (hour >= 18 && hour <= 21) {
      // Evening: low-moderate risk
      hourRisk = 0.3;
    } else {
      // Night (22-23): moderate-high risk
      hourRisk = 0.6;
    }
    const normHour = hourRisk;
    
    // History: logarithmic scaling (history is protective)
    // 0 transactions = 0.0, 1-5 = 0.3-0.6, 10+ = 0.8+
    const normHistory = historyCount === 0 ? 0 : Math.min(Math.log(historyCount + 1) / Math.log(11), 1);

    return { normAmount, normHour, normHistory };
  }

  predict(amount, hour, historyCount) {
    const { normAmount, normHour, normHistory } = this.normalize(amount, hour, historyCount);

    // Compute the dot product (z = w1*x1 + w2*x2 + w3*x3 + b)
    const z =
      this.weights.amount * normAmount +
      this.weights.hour * normHour +
      this.weights.history * normHistory +
      this.bias;

    // Additional hardcoded risk penalties to simulate a more complex decision tree combined with LR
    let penalty = 0;
    if (amount > 25000) penalty += 1.5; // High amount threshold (applies new threshold)
    if (amount > 10000) penalty += 0.8; // Moderate amount penalty
    if (amount > 5000) penalty += 0.3; // Slight penalty for mid-range transfers
    if (hour <= 5) penalty += 1.5; // Atypical timing
    if (historyCount === 0) {
      // Graduated penalty for new recipients based on amount
      if (amount > 2000) penalty += 1.6;
      else if (amount > 1000) penalty += 1.2;
      else if (amount > 500) penalty += 0.6;
      else penalty += 0.2;
    }

    // Final activation
    const probability = this.sigmoid(z + penalty);
    
    // Convert probability (0.0 to 1.0) to a score (0 to 100)
    let score = Math.floor(probability * 100);
    
    // Ensure score makes sense
    score = Math.max(0, Math.min(score, 99));

    const riskLevel = score >= 75 ? "high" : score >= 40 ? "medium" : "low";
    const recommendation = score >= 75 ? "block" : score >= 40 ? "verify" : "allow";

    const reasons = [];
    if (amount > 25000) reasons.push("Very large transfer amount requires verification");
    else if (amount > 10000) reasons.push("Large transfer amount detected by ML model");
    if (hour <= 5) reasons.push("Transaction timing flagged as anomalous by ML model");
    if (historyCount === 0) reasons.push(`New payee detected (risk increases with amount)`);

    return {
      score,
      riskLevel,
      recommendation,
      modelVersion: "v2.0-improved",
      reasons,
      confidence: (Math.abs(probability - 0.5) * 2 * 100).toFixed(1) + "%"
    };
  }
}
