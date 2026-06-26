from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

CSV_FILE_PATH = os.path.join(os.path.dirname(__file__), 'data', 'network_logs.csv')

# BAGO: Dito natin iipunin ang mga IPs na na-block na natin
BANNED_IPS = set()

@app.route('/api/stats', methods=['GET'])
def get_network_stats():
   df = pd.read_csv(CSV_FILE_PATH)

   total_logs = len(df)
   blocked_requests = len(df[df['status'] == 'BLOCK'])

   failed_attempts = df[df['status'] == 'BLOCK']['source_ip'].value_counts()
   suspicious_ips = failed_attempts[failed_attempts > 2].index.tolist()

   # BAGO: I-filter natin! Kung na-ban na ang IP, wag na natin siyang i-alert.
   active_threats = [ip for ip in suspicious_ips if ip not in BANNED_IPS]

   protocol_counts = df['protocol'].value_counts()
   protocol_data = [{"name": str(k), "value": int(v)} for k, v in protocol_counts.items()]

   dashboard_data = {
      "totalConnections": total_logs,
      "blockedConnections": blocked_requests,
      "threatDetected": len(active_threats) > 0,
      "alerts": active_threats, # Ipapasa na natin yung mismong IP sa frontend
      "bannedIps": list(BANNED_IPS), # Ipapasa rin natin ang listahan ng na-ban na
      "protocolData": protocol_data
    }
   
   return jsonify(dashboard_data)

# BAGO: Ito ang sasalo ng signal kapag pinindot mo ang "BLOCK IP" sa React
@app.route('/api/block', methods=['POST'])
def block_ip():
    data = request.json
    ip_to_block = data.get('ip')
    
    if ip_to_block:
        BANNED_IPS.add(ip_to_block)
        return jsonify({"status": "success", "message": f"Threat Neutralized! IP {ip_to_block} is now banned."})
        
    return jsonify({"status": "error"}), 400

if __name__ == '__main__':
   print("Flask server is starting on http://127.0.0.1:5000")
   app.run(debug=True, port=5000)