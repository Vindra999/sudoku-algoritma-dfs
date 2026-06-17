# pyrefly: ignore [missing-import]
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from solver import PythonSudokuSolver
import os

app = Flask(__name__, static_url_path='', static_folder='.', template_folder='.')
CORS(app)

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/api/generate', methods=['GET'])
def generate():
    difficulty = request.args.get('difficulty', 'medium')
    solver = PythonSudokuSolver()
    board = solver.generate(difficulty)
    return jsonify({"board": board})

@app.route('/api/solve', methods=['POST'])
def solve():
    data = request.json
    if not data or 'board' not in data:
        return jsonify({"error": "No board data provided"}), 400

    board = data['board']
    solver = PythonSudokuSolver()
    solver.load_board(board)
    success, history = solver.solve_dfs_visual()
    
    return jsonify({
        "success": success,
        "history": history,
        "final_board": solver.get_flat_board()
    })

@app.route('/api/validate', methods=['POST'])
def validate():
    # Simple validation endpoint, though we could still use a lightweight JS for this
    # to avoid network latency on every keystroke. 
    pass

if __name__ == '__main__':
    print("Mulai Server Flask...")
    app.run(debug=True, port=5000)
