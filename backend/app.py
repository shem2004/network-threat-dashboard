from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

CSV_FILE_PATH = os.path.join(os.path.dirname(__file__), 'data', 'network_logs.csv')

@app.route('/api/stats', methods=['GET'])
def get_network_stats():
   
   df = pd.read_csv(CSV_FILE_PATH)

   total_logs = len(df)
   blocked_requests = len(df[df['status'] == 'BLOCK'])

   failed_attenmpts = df[df['status'] == 'BLOCK']['source_ip'].value_counts()
   suspicious_ips = failed_attenmpts[failed_attenmpts > 2].index.tolist()

   dashboard_data = {
      "totalConnections": total_logs,
      "blockedConnections": blocked_requests,
      "threatDetected": len(suspicious_ips) > 0,
      "alerts": [f"Potential Brute Force Attack from {ip} on port 22!" for ip in suspicious_ips]
    }
   
   return jsonify(dashboard_data)

if __name__ == '__main__':
   print("Flask server is starting on http://127.0.0.1:5000")
   app.run(debug=True, port=5000)