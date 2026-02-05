import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [rates, setRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toggling, setToggling] = useState({});

    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const fetchFavorites = async () => {
        try {
            const response = await api.get('/favorites');
            setFavorites(response.data);
            return response.data;
        } catch (err) {
            console.error('Error fetching favorites:', err);
            setError('Erro ao buscar favoritos');
            return [];
        }
    };

    const fetchRates = async (symbols) => {
        if (!symbols || symbols.length === 0) {
            setRates([]);
            return;
        }

        try {
            setError('');
            const symbolsStr = symbols.join(',');
            const response = await api.get(`/rates?symbols=${symbolsStr}&to=BRL`);
            setRates(response.data);
        } catch (err) {
            console.error('Error fetching rates:', err);
            setError(err.response?.data?.error || 'Erro ao buscar cotações');
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const favs = await fetchFavorites();
            await fetchRates(favs);
            setLoading(false);
        };

        loadData();
    }, []);

    const toggleFavorite = async (symbol) => {
        setToggling(prev => ({ ...prev, [symbol]: true }));

        try {
            const response = await api.post('/favorites/toggle', { symbol });
            const newFavorites = response.data.favorites;
            setFavorites(newFavorites);
            await fetchRates(newFavorites);
        } catch (err) {
            console.error('Error toggling favorite:', err);
            alert('Erro ao atualizar favorito');
        } finally {
            setToggling(prev => ({ ...prev, [symbol]: false }));
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // SVG Icons
    const StarIcon = ({ filled }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={filled ? "#fbbf24" : "none"} stroke={filled ? "#fbbf24" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
    );

    const ChartIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 20V10"></path>
            <path d="M12 20V4"></path>
            <path d="M6 20v-6"></path>
        </svg>
    );

    const LogoutIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
    );

    const EmptyStarIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="empty-icon-svg">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
    );

    return (
        <div className="favorites-page">
            <div className="favorites-container">
                <div className="favorites-header">
                    <div>
                        <h1>Moedas Favoritas</h1>
                        <p className="user-info">{user?.email}</p>
                    </div>
                    <div className="header-actions">
                        <button
                            onClick={() => navigate('/rates')}
                            className="btn-secondary"
                        >
                            <span className="icon-wrapper"><ChartIcon /></span>
                            Todas Cotações
                        </button>
                        <button onClick={handleLogout} className="btn-logout">
                            <span className="icon-wrapper"><LogoutIcon /></span>
                            Sair
                        </button>
                    </div>
                </div>

                {loading && (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Carregando favoritos...</p>
                    </div>
                )}

                {error && (
                    <div className="error-box">
                        <h3>Erro</h3>
                        <p>{error}</p>
                    </div>
                )}

                {!loading && !error && favorites.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-icon"><EmptyStarIcon /></div>
                        <h2>Nenhuma moeda favorita</h2>
                        <p>Você ainda não adicionou nenhuma moeda aos favoritos.</p>
                        <button
                            onClick={() => navigate('/rates')}
                            className="btn-primary"
                        >
                            Adicionar Favoritos
                        </button>
                    </div>
                )}

                {!loading && !error && favorites.length > 0 && (
                    <div className="rates-table-wrapper">
                        <table className="rates-table">
                            <thead>
                                <tr>
                                    <th>Moeda</th>
                                    <th>Valor em BRL</th>
                                    <th>Favorito</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rates.map((rate) => (
                                    <tr key={rate.symbol}>
                                        <td className="currency-name">
                                            <strong>{rate.symbol}</strong>
                                        </td>
                                        <td className="currency-rate">
                                            {rate.rate ? (
                                                <>R$ {rate.rate}</>
                                            ) : (
                                                <span className="error-text">Indisponível</span>
                                            )}
                                        </td>
                                        <td className="currency-favorite">
                                            <button
                                                onClick={() => toggleFavorite(rate.symbol)}
                                                className="btn-favorite active"
                                                disabled={toggling[rate.symbol]}
                                                title="Remover dos favoritos"
                                            >
                                                {toggling[rate.symbol] ? (
                                                    <div className="spinner-small"></div>
                                                ) : (
                                                    <StarIcon filled={true} />
                                                )}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Favorites;
