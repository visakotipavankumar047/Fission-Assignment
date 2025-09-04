import React from 'react';

// Define the CSS as a string with media queries
const ourMissionStyles = `
/* Base Styles (for all devices) */
.our-mission-section {
    display: flex;
    flex-direction: column;
    padding: 0px;
    align-items: center;
    gap: 0px;
    text-align: center;
    margin-top: 50px;
}

.our-mission-heading {
    font-size: 70px;
    font-weight: bold;
    letter-spacing: 2px;
    line-height: 1.1;
    margin-bottom: 0px;
    color: #292525;
    text-align: left;
    padding-right:10px
}

/* Mobile-specific styles (for screens up to 767px wide) */
@media (max-width: 767px) {
    .our-mission-heading {
        padding-left: 40px;
    }
    .our-mission-heading-context {
        padding:40px;
        padding-top:0;
        padding-bottom:0;
        text-align:left;
    }

}

.our-mission-heading-context {
    color: grey;
    margin-top: 10px;
    margin-right:20px
}

.mission-image {
    width: 420px;
    height: 420px;
    padding:20px;
    padding-top:0;
}

.mission-logo, .mission-image {
    max-width: auto;
    height: auto;
}

/* Tablet and Desktop Styles (for screens 768px and wider) */
@media (min-width: 768px) {
    .our-mission-section {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        padding: 40px;
        margin-top: 100px;
        margin-bottom: 50px;
        align-items: flex-start;
        justify-content: center;
        max-width: 1200px;
        margin-left: auto;
        margin-right: auto;
        text-align: left;
    }

    .our-mission-content {
        align-items: flex-start;
        padding-left: 60px;
    }

    .mission-image {
        margin-left: 60px;
    }

    .our-mission-heading {
        font-size: 60px;
        padding-top: 40px;
        text-align: left;
    }
}
`;

const OurMission = () => {
    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: ourMissionStyles }} />

            <section className="our-mission-section">
                <div className="our-mission-content">
                    <h1 className="our-mission-heading font-anton">
                        OUR MISSION: <br /> BEYOND PROFITS
                    </h1>
                    <p className='our-mission-heading-context'>
                        Fission isn’t here to chase unicorn valuations—it’s here to empower one million people with meaningful work.
                        We’ve built every venture and product with that intention, preserving independence and prioritizing mission over margins.
                    </p>
                    <svg
                        viewBox="0 0 474 151"
                        fill="none"
                        className="mission-logo"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-label="Mission Logo"
                    >
                        <path d="M17.4531 70.625C11.9583 70.625 ...[your SVG path data]..." fill="#1D1D1D" />
                    </svg>
                </div>
                <div className="mission-image-wrapper">
                    <img
                        src={`${import.meta.env.BASE_URL}images/beyondProfits.png`}
                        alt="Beyond Profits"
                        className="mission-image"
                        onError={() => console.error('Failed to load Beyond Profits image')}
                    />
                </div>
            </section>
        </>
    );
};

export default OurMission;