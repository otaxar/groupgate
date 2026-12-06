import React, { Component } from 'react';
import { Modal, Button, Form, Card, Grid } from 'semantic-ui-react';
import InlineError from "../messages/InlineError";

// Correction of the default Modal formatting bug
const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

const providerOptions = [
  { value: '', text: 'Select Provider' },
  { value: 'LinkedIn', text: 'LinkedIn' },
  { value: 'Git', text: 'Git' },
  { value: 'StackOverflow', text: 'StackOverflow' },
  { value: 'HackerRank', text: 'HackerRank' },
  { value: 'Other', text: 'Other' },
];

class ModalAddRef extends Component {
  constructor(props) {
    super(props);
    this.state = {
      provider: props.provider || '',
      url: props.url || '',
      open: false,
      errors: {},
      providerOK: false,
      urlOK: false,
    };
  }

  componentDidUpdate(prevProps) {
    // Update when editMode changes OR when in edit mode and props change
    if (prevProps.editMode !== this.props.editMode ||
        (this.props.editMode && (
          prevProps.provider !== this.props.provider ||
          prevProps.url !== this.props.url
        ))) {
      this.setState({
        provider: this.props.provider || '',
        url: this.props.url || '',
        errors: {},
        providerOK: !!this.props.provider,
        urlOK: !!this.props.url,
      });
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      providerOK: !!this.props.provider,
      urlOK: !!this.props.url,
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      provider: '',
      url: '',
      providerOK: false,
      urlOK: false,
      open: false,
      errors: {},
    });
  };

  validate = () => {
    const errors = {};
    if (!this.state.provider) { errors.provider = "Provider must be selected"; }
    if (!this.state.url) { errors.url = "URL can't be blank"; }
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      if (this.props.editMode) {
        let payload = {
          provider: this.state.provider,
          url: this.state.url
        };
        // RefList.editRef expects (id, payload) - match argument order
        this.props.update(this.props.index, payload);
      } else {
        let payload = {
          provider: this.state.provider,
          url: this.state.url
        };
        this.props.add(payload);
      }
    }
  };

  handleProviderChange = (e) => {
    this.setState({ provider: e.target.value });
    if (e.target.value) this.setState({ providerOK: true });
  };

  render() {
    const { open, dimmer, errors, providerOK, urlOK } = this.state;
    const isEdit = this.props.editMode;

    return (
      <div>
        {isEdit ? (
          <Button icon='pencil' size='mini' basic floated='right' onClick={this.show('blurring')} />
        ) : (
          <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Reference</Button>
        )}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>{isEdit ? 'Edit Reference' : '+ Add Reference'}</Modal.Header>
          <Modal.Content>
            <Card.Group itemsPerRow={1}>
              <Card>
                <Card.Content>
                  <Card.Description>
                    <Form>
                      <Grid>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.provider}>
                              <Form.Field control='select' fluid>
                                <select
                                  className='ui dropdown'
                                  value={this.state.provider}
                                  onChange={this.handleProviderChange}
                                >
                                  {providerOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>
                                      {opt.text}
                                    </option>
                                  ))}
                                </select>
                              </Form.Field>
                              {errors.provider && <InlineError text={errors.provider} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.url}>
                              <Form.Input
                                fluid
                                placeholder='Reference URL (required, paste the HTTP address here)'
                                type='text'
                                id='url'
                                name='url'
                                className='login-form-control'
                                value={this.state.url}
                                onChange={(e) => {
                                  this.setState({ url: e.target.value });
                                  if (e.target.value)
                                    this.setState({ urlOK: true });
                                  else
                                    this.setState({ urlOK: false });
                                }}
                              />
                              {errors.url && <InlineError text={errors.url} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>

                      </Grid>
                    </Form>
                  </Card.Description><br />
                  <Card.Description>
                  </Card.Description>
                  <br />
                </Card.Content>
              </Card>
            </Card.Group>
          </Modal.Content>
          <Modal.Actions>
            <Button color='black' onClick={this.close}>
              Cancel
            </Button>
            <Button
              disabled={!providerOK || !urlOK}
              positive
              icon='checkmark'
              labelPosition='right'
              content='Save'
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
      </div>
    );
  }
}

export default ModalAddRef;