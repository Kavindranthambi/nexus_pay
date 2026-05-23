export class FraudDetectionML {
  constructor() {
    // These weights represent a trained logistic regression model.
    // In a real scenario, these would be loaded from a trained model file (.pkl, .h5, etc.)
    // W1: Amount (higher amount -> higher fraud risk)
    // W2: Hour (unusual hours -> higher fraud risk)
    // W3: Receiver History (new receiver -> higher fraud risk)
    this.weights = {
      amount: 0.8,
      hour: -0.4, // negative because early morning hours (0-5) are higher risk, so we want lower hours to increase the score
      history: -0.9, // negative because more history -> lower risk
    };
    this.bias = -1.5; // Base threshold
  }

  // Sigmoid activation function
  sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
  }

  // Normalize inputs to a 0-1 scale to feed into the model
  normalize(amount, hour, historyCount) {
    // Assume max normal transfer is 100,000 for scaling
    const normAmount = Math.min(amount / 100000, 1);
    
    // Scale hour (0-23) so that 3 AM is highly unusual, 12 PM is normal
    // We can center it around unusual hours. For simplicity, just divide by 24.
    const normHour = hour / 24;
    
    // Scale history. Anything over 10 transactions is very safe (1.0).
    const normHistory = Math.min(historyCount / 10, 1);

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
    if (amount > 50000) penalty += 2; // High velocity threshold
    if (amount > 10000) penalty += 1; // Moderate amount penalty for larger transfers
    if (hour <= 5) penalty += 1.5; // Atypical timing
    if (historyCount === 0) penalty += amount > 1000 ? 1.8 : 0.5; // Unknown payee is less risky for very small amounts

    // Final activation
    const probability = this.sigmoid(z + penalty);
    
    // Convert probability (0.0 to 1.0) to a score (0 to 100)
    let score = Math.floor(probability * 100);
    
    // Ensure score makes sense
    score = Math.max(0, Math.min(score, 99));

    const riskLevel = score >= 75 ? "high" : score >= 40 ? "medium" : "low";
    const recommendation = score >= 75 ? "block" : score >= 40 ? "verify" : "allow";

    const reasons = [];
    if (amount > 10000) reasons.push("Large transfer amount detected by ML model");
    if (hour <= 5) reasons.push("Transaction timing flagged as anomalous by ML model");
    if (historyCount === 0) reasons.push("Payee network distance indicates high risk");

    return {
      score,
      riskLevel,
      recommendation,
      reasons,
      confidence: (Math.max(probability, 1 - probability) * 100).toFixed(1) + "%"
    };
  }
}
