"""Local accounts and revocable, opaque sessions."""
import hashlib
import secrets
import sqlite3
import time
from flask import g, request, redirect, render_template, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from .store import db
from .advisor import words

COOKIE = 'raksha_session'
TTL = 7 * 86400


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def register(app):
    @app.before_request
    def authenticate():
        if request.endpoint in ('static', 'service_worker'):
            return
        if request.method not in ('GET', 'HEAD'):
            if request.headers.get('Sec-Fetch-Site') in ('cross-site', 'same-site'):
                return '', 403
            if request.origin and request.origin != request.host_url.rstrip('/'):
                return '', 403
        conn = db()
        conn.execute('CREATE TABLE IF NOT EXISTS users(owner TEXT PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT)')
        conn.execute('CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, owner TEXT, expires INTEGER)')
        g.token = digest(request.cookies.get(COOKIE, ''))
        row = conn.execute('SELECT owner, username FROM sessions JOIN users USING(owner) WHERE token=? AND expires>?',
                           (g.token, time.time())).fetchone()
        if row:
            g.sid, g.username = row
            if request.headers.get('X-Account', g.sid) != g.sid:
                return jsonify(error='login'), 401
        if request.endpoint in ('login', 'logout') or row:
            return
        if request.path == '/':
            return redirect('/login')
        return jsonify(error='login'), 401

    @app.after_request
    def private(response):
        if request.endpoint != 'static':
            response.headers['Cache-Control'] = 'no-store'
        return response

    @app.route('/login', methods=['GET','POST'])
    def login():
        if 'sid' in g:
            return redirect('/')
        if request.method == 'GET':
            return render_template('login.html', words=words)
        name = request.form.get('username','').strip().casefold()
        password = request.form.get('password','')
        new = request.form.get('mode') == 'register'
        if not (3 <= len(name) <= 48 and 8 <= len(password) <= 128):
            return jsonify(error='limits'), 400
        with db() as conn:
            if new:
                owner = secrets.token_hex(16)
                try:
                    conn.execute('INSERT INTO users VALUES (?,?,?)',
                                 (owner, name, generate_password_hash(password)))
                except sqlite3.IntegrityError:
                    return jsonify(error='taken'), 409
            else:
                row = conn.execute('SELECT owner,password_hash FROM users WHERE username=?',(name,)).fetchone()
                if not row or not check_password_hash(row[1],password):
                    return jsonify(error='invalid'), 401
                owner = row[0]
            token = secrets.token_urlsafe(32)
            conn.execute('DELETE FROM sessions WHERE expires<=?',(time.time(),))
            conn.execute('INSERT INTO sessions VALUES (?,?,?)',(digest(token),owner,int(time.time())+TTL))
        response = jsonify(ok=True)
        response.set_cookie(COOKIE,token,max_age=TTL,httponly=True,samesite='Strict',secure=request.is_secure)
        response.delete_cookie('farm_id')
        return response

    @app.post('/logout')
    def logout():
        with db() as conn:
            conn.execute('DELETE FROM sessions WHERE token=?',(g.token,))
        response = redirect('/login',303)
        response.delete_cookie(COOKIE)
        return response
