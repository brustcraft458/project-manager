var Storage = (function() {
    'use strict';
    
    function Storage() {
        // Constructor if needed
    }

    // Generic method to get item from localStorage
    Storage.prototype.get = function(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.error('Error getting data from localStorage:', error);
            return null;
        }
    };

    // Generic method to set item in localStorage
    Storage.prototype.set = function(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (error) {
            console.error('Error setting data in localStorage:', error);
            return false;
        }
    };

    // Get JSON data from localStorage
    Storage.prototype.getJSON = function(key) {
        try {
            var data = this.get(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error parsing JSON from localStorage:', error);
            return null;
        }
    };

    // Set JSON data in localStorage
    Storage.prototype.setJSON = function(key, value) {
        try {
            var jsonString = JSON.stringify(value);
            return this.set(key, jsonString);
        } catch (error) {
            console.error('Error stringifying JSON for localStorage:', error);
            return false;
        }
    };

    // Remove item from localStorage
    Storage.prototype.remove = function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing data from localStorage:', error);
            return false;
        }
    };

    // Clear all localStorage data
    Storage.prototype.clear = function() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    };

    // Check if localStorage is available
    Storage.prototype.isAvailable = function() {
        try {
            var test = 'test';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            console.error('localStorage is not available:', error);
            return false;
        }
    };

    // Get all keys from localStorage
    Storage.prototype.getAllKeys = function() {
        try {
            var keys = [];
            for (var i = 0; i < localStorage.length; i++) {
                keys.push(localStorage.key(i));
            }
            return keys;
        } catch (error) {
            console.error('Error getting keys from localStorage:', error);
            return [];
        }
    };

    return Storage;
})();