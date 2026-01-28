import React from 'react';
import { Modal, ModalProps } from 'antd';

interface ModalWrapperProps extends Omit<ModalProps, 'visible'> {
	visible?: boolean;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({ visible, ...props }) => {
	// Ant Design 4.x dùng 'open', nhưng để an toàn cho cả version cũ
	const modalProps = {
		...props,
		// Sử dụng prop phù hợp với version
		...(visible !== undefined ? { visible } : {}),
		...(visible !== undefined ? { open: visible } : {}),
	};

	return <Modal {...modalProps} />;
};

export default ModalWrapper;
