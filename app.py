from flask import Flask, render_template, jsonify, request
from datetime import datetime
import json
import os

app = Flask(__name__)

# File to store calculation history
HISTORY_FILE = 'history.json'

def load_history():
    """Load calculation history from file"""
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, 'r') as f:
            try:
                return json.load(f)
            except:
                return []
    return []

def save_history(history):
    """Save calculation history to file"""
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f)

@app.route('/')
def index():
    """Render the main calculator page"""
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    """Perform calculation and save to history"""
    try:
        data = request.json
        expression = data.get('expression', '')
        
        # Security: Only allow safe mathematical operations
        allowed_chars = set('0123456789+-*/.()% ')
        if not all(c in allowed_chars for c in expression):
            return jsonify({'error': 'Invalid characters in expression'}), 400
        
        # Evaluate the expression
        result = eval(expression, {"__builtins__": {}}, {})
        
        # Format result (remove trailing .0 for integers)
        if isinstance(result, float) and result.is_integer():
            result = int(result)
        
        # Create history entry
        history_entry = {
            'id': datetime.now().isoformat(),
            'expression': expression,
            'result': str(result),
            'timestamp': datetime.now().strftime('%H:%M:%S'),
            'date': datetime.now().strftime('%Y-%m-%d')
        }
        
        # Load existing history
        history = load_history()
        
        # Add new entry (limit to 50 entries)
        history.insert(0, history_entry)
        history = history[:50]
        
        # Save history
        save_history(history)
        
        return jsonify({
            'result': result,
            'history': history
        })
        
    except ZeroDivisionError:
        return jsonify({'error': 'Division by zero error'}), 400
    except Exception as e:
        return jsonify({'error': f'Calculation error: {str(e)}'}), 400

@app.route('/history', methods=['GET', 'DELETE'])
def manage_history():
    """Get or clear calculation history"""
    if request.method == 'DELETE':
        save_history([])
        return jsonify({'message': 'History cleared'})
    
    history = load_history()
    return jsonify({'history': history})

@app.route('/memory', methods=['POST'])
def memory_operations():
    """Handle memory operations"""
    data = request.json
    operation = data.get('operation')
    value = data.get('value', 0)
    
    # In a production app, you'd store this in a database
    # For simplicity, we'll use session (requires secret key)
    from flask import session
    
    if 'memory' not in session:
        session['memory'] = 0
    
    if operation == 'store':
        session['memory'] = value
    elif operation == 'recall':
        return jsonify({'value': session['memory']})
    elif operation == 'add':
        session['memory'] += float(value)
    elif operation == 'clear':
        session['memory'] = 0
    
    return jsonify({'memory': session['memory']})

if __name__ == '__main__':
    app.secret_key = 'calculator-secret-key-123'
    app.run(debug=True, port=5000)