class poi {

    constructor({ name, lat, lng }) {
        this.name = String(name ?? '').trim();
        this.lat = lat !== undefined && lat !== null ? Number(lat) : null;
        this.lng = lng !== undefined && lng !== null ? Number(lng) : null;
    }

    isValid() {
        return (
            this.name.length > 0 &&
            Number.isFinite(this.lat) && this.lat >= -90 && this.lat <= 90 &&
            Number.isFinite(this.lng) && this.lng >= -180 && this.lng <= 180
        );
    }
}

module.exports = poi;