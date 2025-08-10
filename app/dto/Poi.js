class Poi {
    /**
     * @param {Object} data
     * @param {string} data.name  - 장소명
     * @param {number} data.lat   - 위도
     * @param {number} data.lng   - 경도
     */
    constructor({ name, lat, lng }) {
        this.name = String(name ?? '').trim();
        this.lat = Number(lat);
        this.lng = Number(lng);
    }

    /**
     * 간단한 유효성 검증
     */
    isValid() {
        return (
            this.name.length > 0 &&
            Number.isFinite(this.lat) && this.lat >= -90 && this.lat <= 90 &&
            Number.isFinite(this.lng) && this.lng >= -180 && this.lng <= 180
        );
    }
}

module.exports = Poi;
