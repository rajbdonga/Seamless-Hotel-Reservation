class CookieCleanupMiddleware:
    """
    Middleware to ensure only essential cookies (CSRF and session) are set.
    Removes any unwanted third-party cookies.
    """
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # List of allowed cookie names
        allowed_cookies = ['csrftoken', 'sessionid']
        
        # Get all cookies from the response
        if hasattr(response, 'cookies'):
            cookies_to_delete = []
            
            # Check for unwanted cookies
            for cookie_name in response.cookies:
                if cookie_name not in allowed_cookies:
                    cookies_to_delete.append(cookie_name)
            
            # Delete unwanted cookies
            for cookie_name in cookies_to_delete:
                if cookie_name in response.cookies:
                    del response.cookies[cookie_name]
        
        return response
