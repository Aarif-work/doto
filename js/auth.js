class AuthService {
    constructor() {
        this.googleClientId = '964113780245-s6t254l98d17688s22fct5ni9tog4qvr.apps.googleusercontent.com';
        this.currentUser = null;
        this.initializeGoogle();
    }

    async initializeGoogle() {
        // Wait for Google API to load
        await this.waitForGoogle();
        
        google.accounts.id.initialize({
            client_id: this.googleClientId,
            callback: this.handleCredentialResponse.bind(this),
            ux_mode: 'popup'
        });
    }

    waitForGoogle() {
        return new Promise((resolve) => {
            const checkGoogle = () => {
                if (typeof google !== 'undefined' && google.accounts) {
                    resolve();
                } else {
                    setTimeout(checkGoogle, 100);
                }
            };
            checkGoogle();
        });
    }

    async handleCredentialResponse(response) {
        // Decode JWT token to get user info
        const userInfo = this.parseJwt(response.credential);
        
        try {
            const apiResponse = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: userInfo.email,
                    name: userInfo.name || userInfo.email.split('@')[0],
                    google_id: userInfo.sub,
                    picture_url: userInfo.picture || ''
                })
            });
            
            if (apiResponse.ok) {
                this.currentUser = await apiResponse.json();
                if (this.onSignInSuccess) {
                    this.onSignInSuccess(this.currentUser);
                }
            } else {
                throw new Error('Authentication failed');
            }
        } catch (error) {
            console.error('Auth error:', error);
            if (this.onSignInError) {
                this.onSignInError(error);
            }
        }
    }

    parseJwt(token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    }

    async signInWithGoogle() {
        return new Promise((resolve, reject) => {
            this.onSignInSuccess = resolve;
            
            // Try prompt first
            google.accounts.id.prompt((notification) => {
                if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                    // Fallback to OAuth popup
                    const client = google.accounts.oauth2.initTokenClient({
                        client_id: this.googleClientId,
                        scope: 'email profile openid',
                        ux_mode: 'popup',
                        callback: async (tokenResponse) => {
                            if (tokenResponse.access_token) {
                                try {
                                    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
                                        headers: {
                                            'Authorization': 'Bearer ' + tokenResponse.access_token
                                        }
                                    });
                                    const userInfo = await response.json();
                                    
                                    const authResponse = await fetch('/api/auth', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            email: userInfo.email,
                                            name: userInfo.name || userInfo.email.split('@')[0],
                                            google_id: userInfo.id,
                                            picture_url: userInfo.picture || ''
                                        })
                                    });
                                    
                                    if (authResponse.ok) {
                                        this.currentUser = await authResponse.json();
                                        resolve(this.currentUser);
                                    } else {
                                        throw new Error('Authentication failed');
                                    }
                                } catch (error) {
                                    reject(error);
                                }
                            } else {
                                reject('No access token received');
                            }
                        }
                    });
                    client.requestAccessToken();
                }
            });
        });
    }

    getCurrentUser() {
        return this.currentUser;
    }

    signOut() {
        this.currentUser = null;
        if (typeof google !== 'undefined' && google.accounts) {
            google.accounts.id.disableAutoSelect();
        }
    }
}

// Global auth service instance
window.authService = new AuthService();