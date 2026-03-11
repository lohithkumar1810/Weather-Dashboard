import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';

const SearchBar = ({ onSearch }) => {
    const [val, setVal] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (val.trim()) {
            onSearch(val.trim());
            setVal('');
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
            <input
                type="text"
                className="search-input"
                placeholder="Search for a city..."
                value={val}
                onChange={(e) => setVal(e.target.value)}
            />
            <button
                type="submit"
                style={{
                    position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'var(--text-color)', cursor: 'pointer',
                    fontSize: '1.5rem'
                }}
            >
                <FiSearch />
            </button>
        </form>
    );
};

export default SearchBar;
