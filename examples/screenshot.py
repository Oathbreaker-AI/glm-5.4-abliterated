"""Ask GLM-5.4 Abliterated about a screenshot, with the OpenAI Python SDK.

pip install openai, set OATHBREAKER_API_KEY (see the README), then run:
python examples/screenshot.py broken-page.png "What is wrong with this layout?"
Running it uses a little prepaid credit.
"""

import base64
import mimetypes
import os
import sys

from openai import OpenAI

if len(sys.argv) < 2:
    sys.exit('Usage: python examples/screenshot.py IMAGE ["question"]')

path = sys.argv[1]
question = sys.argv[2] if len(sys.argv) > 2 else "What does this screenshot show?"
kind = mimetypes.guess_type(path)[0]
if kind not in {"image/png", "image/jpeg", "image/webp", "image/gif"}:
    sys.exit("Use a PNG, JPEG, WebP or GIF image.")

# The image travels inside the request, as a base64 data URL.
with open(path, "rb") as file:
    data_url = f"data:{kind};base64,{base64.b64encode(file.read()).decode()}"

client = OpenAI(
    base_url="https://oathbreaker.ai/v1",
    api_key=os.environ["OATHBREAKER_API_KEY"],
    timeout=650.0,  # long answers can take minutes
    max_retries=0,  # look at a failed request before sending it again
)

response = client.chat.completions.create(
    model="oathbreaker-glm-5.4",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": question},
                {"type": "image_url", "image_url": {"url": data_url}},
            ],
        }
    ],
    max_tokens=4096,  # includes reasoning tokens
    reasoning_effort="low",
)

choice = response.choices[0]
print(choice.message.content or "No final answer returned.")
print("Finish reason:", choice.finish_reason)
print("Usage:", response.usage)
