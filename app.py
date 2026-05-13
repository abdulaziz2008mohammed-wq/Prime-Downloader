from flask import Flask, render_template, request, jsonify
import yt_dlp

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    url = request.json.get('url')
    ydl_opts = {'quiet': True, 'no_warnings': True}

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            formats = []
            for f in info.get('formats', []):
                # نأخذ الصيغ المباشرة التي تحتوي على روابط جاهزة
                if f.get('url'):
                    formats.append({
                        'resolution': f.get('resolution') or f"{f.get('height')}p",
                        'ext': f.get('ext'),
                        'url': f.get('url'),
                        'vcodec': f.get('vcodec', 'none'), # للتفريق بين الفيديو والصوت
                    })

            return jsonify({
                "title": info.get('title'),
                "thumbnail": info.get('thumbnail'),
                "formats": formats[::-1]
            })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)