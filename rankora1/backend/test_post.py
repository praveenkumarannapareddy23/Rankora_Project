import requests
url='http://127.0.0.1:8000/api/predict'
payload={"rank":1000,"category":"OC","gender":"Male","branch":"Computer Science and Engineering"}
resp=requests.post(url,json=payload)
print(resp.status_code)
print(resp.text)
