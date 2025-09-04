import React from 'react';
import PropTypes from 'prop-types';

/* Use 140% travel so the glyph fully clears the circle */
const dirClassMap = {
  right: {
    frontLeave: 'group-hover/btn:translate-x-[140%]',
    backFrom: '-translate-x-[140%]',
    backTo: 'group-hover/btn:translate-x-0',
  },
  left: {
    frontLeave: 'group-hover/btn:-translate-x-[140%]',
    backFrom: 'translate-x-[140%]',
    backTo: 'group-hover/btn:translate-x-0',
  },
  up: {
    frontLeave: 'group-hover/btn:-translate-y-[140%]',
    backFrom: 'translate-y-[140%]',
    backTo: 'group-hover/btn:translate-y-0',
  },
  down: {
    frontLeave: 'group-hover/btn:translate-y-[140%]',
    backFrom: '-translate-y-[140%]',
    backTo: 'group-hover/btn:translate-y-0',
  },
};

const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  type = 'button',
  fullWidth = false,
  arrowDir = 'right',
  arrowSize = 36, // black circle diameter (px)
  arrowGlyphSize = 18, // > glyph size (px)
  arrowColor = '#A1F480', // <-- new: arrow color
  className = '',
  transitionMs = 280,
  ...props
}) => {
  // keep transforms OFF the button itself
  const baseClasses =
    'font-dm-sans font-extrabold rounded-[22px] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-global-5 inline-flex items-center justify-center gap-[10px] transition-[background-color,box-shadow] duration-200';

  const variants = {
    primary: 'bg-[#A1F480] text-black disabled:bg-[#DDEFD4] disabled:text-global-4',
    secondary:
      'bg-global-2 text-global-10 hover:bg-global-3 disabled:bg-global-6 disabled:text-global-4',
    // no hover bg/text swap here
    outline:
      'border border-global-10 text-global-10 disabled:border-global-6 disabled:text-global-6',
  };

  const sizes = {
    small: 'px-3 py-1 text-sm sm:px-4 sm:py-1.5 sm:text-base',
    medium: 'px-4 py-1.5 text-base sm:px-6 sm:py-2 sm:text-lg',
    large: 'px-5 py-2 text-lg sm:px-8 sm:py-3 sm:text-xl',
  };

  const buttonClasses = `
    ${baseClasses}
    ${variants?.[variant]}
    ${sizes?.[size]}
    ${fullWidth ? 'w-full' : 'w-auto'}
    ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
    ${className}
  `
    .trim()
    .replace(/\s+/g, ' ');

  const dir = dirClassMap[arrowDir] ?? dirClassMap.right;
  const tDur = `duration-[${transitionMs}ms]`;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`group/btn ${buttonClasses}`}
      {...props}
    >
      {/* Label: slide-up without clipping */}
      <span className="text-[14px] sm:text-[16px] md:text-[18px] leading-none">
        <span className="relative block overflow-hidden align-middle leading-[1.1] h-[1.1em]">
          <span
            className="block transition-transform duration-300 ease-out group-hover/btn:-translate-y-full">
            
            {children}
          </span>
          <span
            className="block absolute left-0 top-full transition-transform duration-300 ease-out group-hover/btn:-translate-y-full">
   
            {children}
          </span>
        </span>
      </span>

      {/* Static black circle + moving ">" glyph in #A1F480 */}
      <span
        className="relative inline-flex items-center justify-center overflow-hidden pointer-events-none rounded-full bg-black"
        style={{ width: arrowSize, height: arrowSize, color: arrowColor }} // currentColor -> SVG stroke
      >
        {/* front glyph (leaves + fades out) */}
        <svg
          viewBox="0 0 24 24"
          width={arrowGlyphSize}
          height={arrowGlyphSize}
          aria-hidden="true"
          className={`absolute transition-[transform,opacity] ${tDur} ease-out ${
            disabled ? '' : `${dir.frontLeave} group-hover/btn:opacity-0`
          }`}
          style={{ inset: 0, margin: 'auto' }}
        >
          <polyline
            points="8,5 16,12 8,19"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* back glyph (starts off-screen + fades in) */}
        <svg
          viewBox="0 0 24 24"
          width={arrowGlyphSize}
          height={arrowGlyphSize}
          aria-hidden="true"
          className={`absolute transition-[transform,opacity] ${tDur} ease-out ${
            disabled ? '' : `${dir.backFrom} ${dir.backTo} opacity-0 group-hover/btn:opacity-100`
          }`}
          style={{ inset: 0, margin: 'auto' }}
        >
          <polyline
            points="8,5 16,12 8,19"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
};

Button.propTypes = {
  children: PropTypes.node,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  fullWidth: PropTypes.bool,
  arrowDir: PropTypes.oneOf(['right', 'left', 'up', 'down']),
  arrowSize: PropTypes.number,
  arrowGlyphSize: PropTypes.number,
  arrowColor: PropTypes.string, // hex or CSS color
  className: PropTypes.string,
  transitionMs: PropTypes.number,
};

export default Button;
