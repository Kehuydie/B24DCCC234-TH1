import React, { useState, useEffect } from 'react';
import { Card, Input, Button, message, Statistic, Space, Typography, Row, Col, Alert } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, CheckOutlined, ReloadOutlined } from '@ant-design/icons';
import './style.less';

const { Title, Text } = Typography;

const GameDoanSo: React.FC = () => {
	const [randomNumber, setRandomNumber] = useState<number>(0);
	const [guess, setGuess] = useState<string>('');
	const [attempts, setAttempts] = useState<number>(0);
	const [maxAttempts] = useState<number>(10);
	const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
	const [history, setHistory] = useState<{ guess: number; result: 'high' | 'low' | 'correct' }[]>([]);

	// Khởi tạo game
	const initGame = () => {
		const newRandomNumber = Math.floor(Math.random() * 100) + 1;
		setRandomNumber(newRandomNumber);
		setGuess('');
		setAttempts(0);
		setGameStatus('playing');
		setHistory([]);
		console.log('Số bí mật (cho debug):', newRandomNumber);
	};

	useEffect(() => {
		initGame();
	}, []);

	const handleGuess = () => {
		if (!guess || isNaN(parseInt(guess))) {
			message.warning('Vui lòng nhập một số hợp lệ!');
			return;
		}

		const guessNumber = parseInt(guess);
		const newAttempts = attempts + 1;
		setAttempts(newAttempts);

		let result: 'high' | 'low' | 'correct';

		if (guessNumber === randomNumber) {
			result = 'correct';
			setGameStatus('won');
			message.success(`Chúc mừng! Bạn đã đoán đúng số ${randomNumber} sau ${newAttempts} lần!`);
		} else if (guessNumber < randomNumber) {
			result = 'low';
			if (newAttempts >= maxAttempts) {
				setGameStatus('lost');
				message.error(`Bạn đã hết lượt! Số đúng là ${randomNumber}.`);
			} else {
				message.warning('Bạn đoán quá thấp!');
			}
		} else {
			result = 'high';
			if (newAttempts >= maxAttempts) {
				setGameStatus('lost');
				message.error(`Bạn đã hết lượt! Số đúng là ${randomNumber}.`);
			} else {
				message.warning('Bạn đoán quá cao!');
			}
		}

		setHistory([...history, { guess: guessNumber, result }]);
		setGuess('');
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') {
			handleGuess();
		}
	};

	const remainingAttempts = maxAttempts - attempts;

	return (
		<div className='game-container'>
			<Card title={<Title level={2}>🎮 Game Đoán Số</Title>} className='game-card'>
				<Row gutter={[24, 24]}>
					<Col xs={24} md={12}>
						<Card className='game-info-card'>
							<Space direction='vertical' size='large' style={{ width: '100%' }}>
								<div>
									<Text strong>Hướng dẫn:</Text>
									<ul>
										<li>Hệ thống đã sinh ra một số ngẫu nhiên từ 1 đến 100</li>
										<li>Bạn có {maxAttempts} lượt để đoán</li>
										<li>Sau mỗi lần đoán, hệ thống sẽ gợi ý số của bạn cao hay thấp</li>
									</ul>
								</div>

								<div className='stats-section'>
									<Row gutter={16}>
										<Col span={12}>
											<Statistic title='Lượt đã đoán' value={attempts} suffix={`/ ${maxAttempts}`} />
										</Col>
										<Col span={12}>
											<Statistic
												title='Lượt còn lại'
												value={remainingAttempts}
												valueStyle={{ color: remainingAttempts > 3 ? '#3f8600' : '#cf1322' }}
											/>
										</Col>
									</Row>
								</div>

								{gameStatus === 'playing' && (
									<div className='input-section'>
										<Input
											size='large'
											placeholder='Nhập số từ 1 đến 100'
											value={guess}
											onChange={(e) => setGuess(e.target.value.replace(/[^0-9]/g, ''))}
											onKeyPress={handleKeyPress}
											maxLength={3}
										/>
										<Button
											type='primary'
											size='large'
											onClick={handleGuess}
											block
											style={{ marginTop: 16 }}
											disabled={!guess}
										>
											Đoán
										</Button>
									</div>
								)}

								<Button icon={<ReloadOutlined />} onClick={initGame} block>
									Chơi lại
								</Button>

								{gameStatus === 'lost' && (
									<Alert message={`Bạn đã hết lượt! Số đúng là ${randomNumber}.`} type='error' showIcon />
								)}

								{gameStatus === 'won' && (
									<Alert message={`Chúc mừng! Bạn đã đoán đúng số ${randomNumber}!`} type='success' showIcon />
								)}
							</Space>
						</Card>
					</Col>

					<Col xs={24} md={12}>
						<Card title='📊 Lịch sử đoán' className='history-card'>
							{history.length === 0 ? (
								<div style={{ textAlign: 'center', padding: '20px' }}>
									<Text type='secondary'>Chưa có lần đoán nào</Text>
								</div>
							) : (
								<div className='history-list'>
									{history.map((item, index) => (
										<div key={index} className={`history-item ${item.result}`}>
											<Space>
												<span className='guess-number'>
													#{index + 1}: {item.guess}
												</span>
												{item.result === 'low' && (
													<>
														<ArrowUpOutlined style={{ color: '#1890ff' }} />
														<Text type='secondary'>(Quá thấp)</Text>
													</>
												)}
												{item.result === 'high' && (
													<>
														<ArrowDownOutlined style={{ color: '#ff4d4f' }} />
														<Text type='secondary'>(Quá cao)</Text>
													</>
												)}
												{item.result === 'correct' && (
													<>
														<CheckOutlined style={{ color: '#52c41a' }} />
														<Text strong style={{ color: '#52c41a' }}>
															(Đúng!)
														</Text>
													</>
												)}
											</Space>
										</div>
									))}
								</div>
							)}
						</Card>
					</Col>
				</Row>
			</Card>
		</div>
	);
};

export default GameDoanSo;
