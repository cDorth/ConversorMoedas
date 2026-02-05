import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const RatesTable = () => {
    const [rates, setRates] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [toggling, setToggling] = useState({});

    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const fetchRates = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/rates?symbols=USD,EUR,GBP&to=BRL');
            setRates(response.data);
        } catch (err) {
            console.error('Error fetching rates:', err);
            setError(err.response?.data?.error || 'Serviço temporariamente indisponível. Tente novamente em alguns instantes.');
        } finally {
            setLoading(false);
        }
    };

    const fetchFavorites = async () => {
        try {
            const response = await api.get('/favorites');
            setFavorites(response.data);
        } catch (err) {
            console.error('Error fetching favorites:', err);
        }
    };

    useEffect(() => {
        fetchRates();
        fetchFavorites();
    }, []);

    const toggleFavorite = async (symbol) => {
        setToggling(prev => ({ ...prev, [symbol]: true }));

        try {
            const response = await api.post('/favorites/toggle', { symbol });
            setFavorites(response.data.favorites);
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

    const isFavorite = (symbol) => {
        return favorites.includes(symbol);
    };

    // SVG Icons
    const StarIcon = ({ filled }) => (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={filled ? "#fbbf24" : "none"} stroke={filled ? "#fbbf24" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
    );

    const RefreshIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M23 4v6h-6"></path>
            <path d="M1 20v-6h6"></path>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
        </svg>
    );

    const LogoutIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
    );

    const StarOutlineIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
    );

    return (
        <div className="rates-page">
            <div className="rates-container">
                <div className="rates-header">
                    <div>
                        <h1>Cotações de Moedas</h1>
                        <p className="user-info">{user?.email}</p>
                    </div>
                    <div className="header-actions">
                        <button
                            onClick={() => navigate('/favorites')}
                            className="btn-secondary"
                        >
                            <span className="icon-wrapper"><StarOutlineIcon /></span>
                            Favoritas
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
                        <p>Carregando cotações...</p>
                    </div>
                )}

                {error && (
                    <div className="error-box">
                        <h3>Erro</h3>
                        <p>{error}</p>
                        <button onClick={fetchRates} className="btn-retry">
                            <span className="icon-wrapper"><RefreshIcon /></span>
                            Tentar Novamente
                        </button>
                    </div>
                )}

                {!loading && !error && (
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
                                                className={`btn-favorite ${isFavorite(rate.symbol) ? 'active' : ''}`}
                                                disabled={toggling[rate.symbol]}
                                                title={isFavorite(rate.symbol) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                                            >
                                                {toggling[rate.symbol] ? (
                                                    <div className="spinner-small"></div>
                                                ) : (
                                                    <StarIcon filled={isFavorite(rate.symbol)} />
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

export default RatesTable;
