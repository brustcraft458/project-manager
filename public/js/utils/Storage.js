var Storage = (function() {
    'use strict';
    
    function Storage() {}

    Storage.prototype.get = function(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.error('Error getting data from localStorage:', error);
            return null;
        }
    };

    Storage.prototype.set = function(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            console.error('Error setting data in localStorage:', error);
            return false;
        }
    };

    Storage.prototype.getJSON = function(key) {
        try {
            var data = this.get(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error parsing JSON from localStorage:', error);
            return null;
        }
    };

    Storage.prototype.setJSON = function(key, value) {
        try {
            var jsonString = JSON.stringify(value);
            return this.set(key, jsonString);
        } catch (error) {
            console.error('Error stringifying JSON for localStorage:', error);
            return false;
        }
    };

    Storage.prototype.remove = function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing data from localStorage:', error);
            return false;
        }
    };

    return Storage;
})();